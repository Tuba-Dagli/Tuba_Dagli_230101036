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
  }>(),
  { baseQuery: () => ({}), endpoint: '/products', description: '' }
)

const route = useRoute()
const router = useRouter()
const ui = useUiStore()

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
  get: () => userQuery.value.sort ?? 'recommended',
  set: (value) => update({ sort: value === 'recommended' ? undefined : value })
})

// Orijinal sitedeki gibi "Filtrele" her genişlikte soldan açılan çekmeceyi açar
function openFilters(): void {
  ui.openDrawer('filters')
}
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
      <button type="button" class="listing__filter-btn" :aria-expanded="ui.activeDrawer === 'filters'" @click="openFilters">
        Filtrele
        <AppIcon name="filter" :size="18" />
      </button>
      <p class="listing__count" aria-live="polite">{{ countText }}</p>
    </div>

    <ul v-if="chips.length" class="listing__chips">
      <li v-for="chip in chips" :key="chip.key"><AppTag :label="chip.label" @remove="chip.remove()" /></li>
      <li><button type="button" class="listing__clear" @click="clearAll">Tümünü temizle</button></li>
    </ul>

    <div class="listing__layout">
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

    <BaseDrawer :open="ui.activeDrawer === 'filters'" title="Filtrele" side="left" width="420px" @close="ui.closeDrawer()">
      <div class="listing__drawer">
        <FilterPanel :facets="facets" :query="userQuery" :sort="sortValue" @update="update" @sort="sort = $event" />
      </div>
      <template #footer>
        <div class="listing__drawer-actions">
          <button type="button" class="listing__drawer-clear" :disabled="!filtered" @click="clearAll">Temizle</button>
          <button type="button" class="listing__drawer-apply" @click="ui.closeDrawer()">Uygula ({{ meta.total }})</button>
        </div>
      </template>
    </BaseDrawer>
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

.listing__drawer {
  padding: 0 24px 24px;
}

.listing__drawer-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.listing__drawer-clear,
.listing__drawer-apply {
  height: 48px;
  border: 1px solid var(--c-text);
  font-size: 16px;
  font-weight: 600;
}

.listing__drawer-clear {
  color: var(--c-text);
  background: var(--c-bg);
}

.listing__drawer-clear:disabled {
  color: var(--c-disabled-text);
  border-color: var(--c-line);
  cursor: not-allowed;
}

.listing__drawer-apply {
  color: #fff;
  background: var(--c-dark);
}

@media (max-width: 575px) {
  .listing__toolbar {
    gap: 12px;
  }

  .listing__count {
    font-size: 14px;
  }
}
</style>
