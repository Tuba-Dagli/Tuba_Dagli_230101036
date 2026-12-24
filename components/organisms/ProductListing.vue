<script setup lang="ts">
// Organism: ürün listeleme. Filtre / sıralama / sayfa bilgisi adres çubuğundaki sorguda tutulur;
// böylece SSR, paylaşılan bağlantılar ve geri/ileri tuşları aynı listeyi gösterir.
import type { Product, ProductQuery, SortOption } from '~/types'

const props = withDefaults(
  defineProps<{
    fetchKey: string
    title: string
    baseQuery?: ProductQuery
    endpoint?: '/products' | '/search'
    description?: string
    /** Adreste sıralama yokken panelde seçili görünen sıralama */
    defaultSort?: SortOption
  }>(),
  { baseQuery: () => ({}), endpoint: '/products', description: '', defaultSort: 'recommended' }
)

const route = useRoute()
const router = useRouter()

const userQuery = computed(() => queryToProductQuery(route.query))
const query = computed<ProductQuery>(() => ({ ...mergeProductQuery(props.baseQuery, userQuery.value), limit: 24 }))

// Anahtar sayfanın kendi useAsyncData anahtarlarıyla çakışmasın diye "listing:" önekiyle kullanılır
const { products, meta, facets, pending, error, refresh } = useProducts(`listing:${props.fetchKey}`, query, props.endpoint)

const errorText = computed(() => (error.value ? apiErrorMessage(error.value) : ''))
const listTop = ref<HTMLElement | null>(null)
const countText = computed(() => `${meta.value.total} Ürün`)
const filtered = computed(() => hasActiveFilters(userQuery.value))

function update(patch: Partial<ProductQuery>): void {
  const next: ProductQuery = { ...userQuery.value, ...patch }
  if (!('page' in patch)) next.page = undefined
  void router.push({ query: productQueryToQuery(next) })
}

function clearAll(): void {
  void router.push({ query: userQuery.value.q ? { q: userQuery.value.q } : {} })
}

// Hedef sitedeki gibi "Daha Fazla Göster": sonraki sayfa adres çubuğuna yazılır (?sayfa=2),
// önceki sayfaların ürünleri listede kalır. Filtre veya sıralama değişince birikim sıfırlanır.
const earlier = ref<Product[]>([])
const filterKey = computed(() => JSON.stringify({ ...userQuery.value, page: undefined }))
watch(filterKey, () => {
  earlier.value = []
})
const shown = computed<Product[]>(() => {
  const seen = new Set<string>()
  return [...earlier.value, ...products.value].filter((product) => {
    if (seen.has(product.id)) return false
    seen.add(product.id)
    return true
  })
})
const shownCount = computed(() => (meta.value.page - 1) * meta.value.limit + products.value.length)

function loadMore(): void {
  earlier.value = shown.value
  update({ page: meta.value.page + 1 })
}

function scrollToList(): void {
  listTop.value?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const sort = computed<SortOption>({
  get: () => userQuery.value.sort ?? props.defaultSort,
  set: (value) => update({ sort: value === props.defaultSort ? undefined : value })
})

// Orijinal sitedeki gibi "Filtrele" sayfanın içinde panel açar: geniş ekranda ürünlerin solunda,
// dar ekranda ürünlerin üstünde; düğmenin yazısı "Filtreyi Gizle" olur.
const filtersOpen = ref(false)
const filterText = computed(() => (filtersOpen.value ? 'Filtreyi Gizle' : 'Filtrele'))
const sortValue = computed(() => sort.value)

// Seçili filtreler etiket olarak gösterilir; her biri tek tıkla kaldırılabilir.
interface ActiveChip {
  key: string
  label: string
  remove: () => void
}
const GENDER_LABELS: Record<string, string> = { kadin: 'Kadın', erkek: 'Erkek', cocuk: 'Çocuk', unisex: 'Unisex' }
const chips = computed<ActiveChip[]>(() => {
  const q = userQuery.value
  const out: ActiveChip[] = []
  const labelOf = (list: Array<{ value: string; label: string }> | undefined, value: string): string =>
    list?.find((item) => item.value === value)?.label ?? value
  for (const value of q.genders ?? []) {
    out.push({ key: `g-${value}`, label: labelOf(facets.value?.genders, value), remove: () => update({ genders: q.genders?.filter((v) => v !== value) }) })
  }
  for (const value of q.group ?? []) {
    out.push({ key: `p-${value}`, label: labelOf(facets.value?.groups, value), remove: () => update({ group: q.group?.filter((v) => v !== value) }) })
  }
  for (const value of q.kind ?? []) {
    out.push({ key: `k-${value}`, label: labelOf(facets.value?.kinds, value), remove: () => update({ kind: q.kind?.filter((v) => v !== value) }) })
  }
  if (q.inStock) out.push({ key: 'stock', label: 'Stoğu Olanlar', remove: () => update({ inStock: undefined }) })
  for (const value of q.type ?? []) {
    out.push({ key: `t-${value}`, label: labelOf(facets.value?.types, value), remove: () => update({ type: q.type?.filter((v) => v !== value) }) })
  }
  for (const value of q.color ?? []) {
    out.push({ key: `c-${value}`, label: labelOf(facets.value?.colors, value), remove: () => update({ color: q.color?.filter((v) => v !== value) }) })
  }
  for (const value of q.size ?? []) {
    out.push({ key: `s-${value}`, label: `Beden ${value}`, remove: () => update({ size: q.size?.filter((v) => v !== value) }) })
  }
  if (q.minPrice != null || q.maxPrice != null) {
    const label = `${q.minPrice != null ? formatPrice(q.minPrice) : '0 TL'} – ${q.maxPrice != null ? formatPrice(q.maxPrice) : '∞'}`
    out.push({ key: 'price', label, remove: () => update({ minPrice: undefined, maxPrice: undefined }) })
  }
  if (q.onSale) out.push({ key: 'sale', label: 'İndirimli', remove: () => update({ onSale: undefined }) })
  if (q.gender) out.push({ key: 'gender', label: GENDER_LABELS[q.gender] ?? q.gender, remove: () => update({ gender: undefined }) })
  return out
})
</script>

<template>
  <section class="listing">
    <header v-if="description || $slots.header" class="listing__header">
      <p v-if="description" class="listing__description">{{ description }}</p>
      <slot name="header" />
    </header>

    <!-- Orijinaldeki gibi başlık, "Filtrele" ve ürün sayısı kaydırınca birlikte üstte kalır -->
    <div ref="listTop" class="listing__toolbar">
      <AppHeading :level="1" variant="page" class="listing__title">{{ title }}</AppHeading>
      <button type="button" class="listing__filter-btn" :aria-expanded="filtersOpen" aria-controls="listing-filters" @click="filtersOpen = !filtersOpen">
        {{ filterText }}
        <AppIcon name="filter" :size="18" />
      </button>
      <p class="listing__count" aria-live="polite">{{ countText }}</p>
    </div>

    <ul v-if="chips.length" class="listing__chips">
      <li v-for="chip in chips" :key="chip.key"><AppTag :label="chip.label" @remove="chip.remove()" /></li>
      <li><button type="button" class="listing__clear" @click="clearAll">Tümünü temizle</button></li>
    </ul>

    <div class="listing__layout" :class="{ 'has-filters': filtersOpen }">
      <aside v-show="filtersOpen" id="listing-filters" class="listing__filters" aria-label="Filtreler">
        <FilterPanel v-if="filtersOpen" :facets="facets" :query="userQuery" :sort="sortValue" @update="update" @sort="sort = $event" />
      </aside>
      <div class="listing__content">
        <ErrorState v-if="error" :message="errorText" @retry="refresh()" />
        <template v-else>
          <EmptyState
            v-if="!pending && !products.length"
            icon="search"
            :title="filtered ? 'Seçili filtrelere uygun ürün bulunamadı.' : 'Bu listede henüz ürün yok.'"
            :text="filtered ? 'Filtrelerden birkaçını kaldırmayı dene.' : 'Yeni ürünler için daha sonra tekrar uğra.'"
          >
            <AppButton v-if="filtered" variant="outline" @click="clearAll">Filtreleri temizle</AppButton>
            <AppButton v-else to="/koleksiyon/yeni-gelenler">Yeni gelenlere göz at</AppButton>
          </EmptyState>
          <div v-else class="listing__results" :class="{ 'is-refreshing': pending && products.length }">
            <ProductGrid :products="shown" :loading="pending && !products.length" :columns="3" />
            <LoadMore :shown="shownCount" :total="meta.total" :loading="pending" @more="loadMore" />
            <button v-if="meta.page > 1 && !earlier.length" type="button" class="listing__first" @click="update({ page: undefined }); scrollToList()">
              İlk ürünlere dön
            </button>
          </div>
        </template>
      </div>
    </div>
  </section>
</template>

<style scoped>
.listing {
  padding: 0 var(--page-pad) 48px;
}

.listing__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  padding-top: 16px;
}

.listing__description {
  max-width: 720px;
  margin-top: 6px;
  color: var(--c-muted-2);
  font-size: 14px;
  line-height: 20px;
}

.listing__toolbar {
  position: sticky;
  top: var(--header-offset, var(--header-h));
  z-index: 5;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 24px;
  margin: 0 calc(-1 * var(--page-pad));
  padding: 12px var(--page-pad);
  background: var(--c-bg);
  transition: top 0.3s ease;
  scroll-margin-top: calc(var(--header-h) + 8px);
}

.listing__title {
  flex: 0 0 100%;
}

.listing__filter-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0;
  background: none;
  border: 0;
  font-size: 16px;
  line-height: 20px;
}

.listing__count {
  color: var(--c-muted-2);
  font-size: 16px;
  line-height: 20px;
}

.listing__count {
  margin-left: auto;
}

.listing__first {
  display: block;
  margin: 12px auto 0;
  padding: 0;
  background: none;
  border: 0;
  font-size: 13px;
  text-decoration: underline;
}

.listing__chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin: 0 0 16px;
  padding: 0;
  list-style: none;
}

.listing__clear {
  padding: 0;
  background: none;
  border: 0;
  font-size: 13px;
  text-decoration: underline;
}

.listing__results {
  transition: opacity 0.2s ease;
}

.listing__results.is-refreshing {
  opacity: 0.5;
  pointer-events: none;
}

.listing__layout.has-filters {
  display: grid;
  grid-template-columns: 350px minmax(0, 1fr);
  gap: 28px;
  align-items: start;
}

.listing__filters {
  position: sticky;
  top: calc(var(--header-offset, var(--header-h)) + 80px);
  max-height: calc(100vh - var(--header-offset, var(--header-h)) - 80px);
  padding-bottom: 24px;
  overflow-y: auto;
  transition: top 0.3s ease;
}

@media (max-width: 1279px) {
  .listing__layout.has-filters {
    grid-template-columns: 252px minmax(0, 1fr);
  }
}

/* Dar ekranda başlık ve sayı solda, "Filtrele" sağda; panel ürünlerin üstünde açılır */
@media (max-width: 1023px) {
  .listing__layout.has-filters {
    grid-template-columns: minmax(0, 1fr);
  }

  .listing__filters {
    position: static;
    max-height: none;
  }

  .listing__toolbar {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0 16px;
  }

  .listing__count {
    grid-row: 2;
    margin-left: 0;
  }

  .listing__filter-btn {
    grid-row: 1;
    grid-column: 2;
  }
}

@media (max-width: 575px) {
  .listing__count {
    font-size: 14px;
  }
}
</style>
