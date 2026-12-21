<script setup lang="ts">
// Organism: filtre paneli — ürün tipi, renk, beden, fiyat aralığı, indirim.
// Masaüstünde liste solunda, mobilde filtre çekmecesinin içinde kullanılır.
import type { ProductFacets, ProductQuery } from '~/types'

const props = defineProps<{ facets: ProductFacets | null; query: ProductQuery }>()
const emit = defineEmits<{ update: [patch: Partial<ProductQuery>]; clear: [] }>()

const openGroups = reactive({ type: true, color: true, size: true, price: false, sale: false })
const minPrice = ref(props.query.minPrice != null ? String(props.query.minPrice) : '')
const maxPrice = ref(props.query.maxPrice != null ? String(props.query.maxPrice) : '')
const priceError = ref('')

watch(
  () => [props.query.minPrice, props.query.maxPrice] as const,
  ([min, max]) => {
    minPrice.value = min != null ? String(min) : ''
    maxPrice.value = max != null ? String(max) : ''
  }
)

const selected = computed(() => ({
  type: props.query.type ?? [],
  color: props.query.color ?? [],
  size: props.query.size ?? []
}))
const activeCount = computed(
  () =>
    selected.value.type.length +
    selected.value.color.length +
    selected.value.size.length +
    (props.query.minPrice != null || props.query.maxPrice != null ? 1 : 0) +
    (props.query.onSale ? 1 : 0)
)

function toggle(key: 'type' | 'color' | 'size', value: string): void {
  const list = selected.value[key]
  const next = list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
  const patch: Partial<ProductQuery> = {}
  patch[key] = next.length ? next : undefined
  emit('update', patch)
}

function applyPrice(): void {
  const min = minPrice.value.trim() === '' ? undefined : Number(minPrice.value)
  const max = maxPrice.value.trim() === '' ? undefined : Number(maxPrice.value)
  if ((min !== undefined && (!Number.isFinite(min) || min < 0)) || (max !== undefined && (!Number.isFinite(max) || max < 0))) {
    priceError.value = 'Fiyatları pozitif sayı olarak gir.'
    return
  }
  if (min !== undefined && max !== undefined && min > max) {
    priceError.value = 'En düşük fiyat en yüksek fiyattan büyük olamaz.'
    return
  }
  priceError.value = ''
  emit('update', { minPrice: min, maxPrice: max })
}

const onSale = computed({
  get: () => props.query.onSale === true,
  set: (value: boolean) => emit('update', { onSale: value || undefined })
})
</script>

<template>
  <div class="filters">
    <div class="filters__head">
      <p class="filters__title">Filtreler<span v-if="activeCount"> ({{ activeCount }})</span></p>
      <button v-if="activeCount" type="button" class="filters__clear" @click="emit('clear')">Tümünü temizle</button>
    </div>

    <p v-if="!facets" class="filters__loading"><AppSpinner :size="20" /></p>

    <template v-else>
      <FilterGroup v-if="facets.types.length" v-model:open="openGroups.type" title="Ürün Tipi" :count="selected.type.length">
        <ul class="filters__list">
          <li v-for="facet in facets.types" :key="facet.value">
            <AppCheckbox :model-value="selected.type.includes(facet.value)" @update:model-value="toggle('type', facet.value)">
              {{ facet.label }} <span class="filters__count">({{ facet.count }})</span>
            </AppCheckbox>
          </li>
        </ul>
      </FilterGroup>

      <FilterGroup v-if="facets.colors.length" v-model:open="openGroups.color" title="Renk" :count="selected.color.length">
        <ul class="filters__colors">
          <li v-for="facet in facets.colors" :key="facet.value">
            <AppColorSwatch
              :hex="facet.hex"
              :label="`${facet.label} (${facet.count})`"
              :selected="selected.color.includes(facet.value)"
              @toggle="toggle('color', facet.value)"
            />
          </li>
        </ul>
      </FilterGroup>

      <FilterGroup v-if="facets.sizes.length" v-model:open="openGroups.size" title="Beden" :count="selected.size.length">
        <ul class="filters__sizes">
          <li v-for="facet in facets.sizes" :key="facet.value">
            <button
              type="button"
              :class="{ 'is-selected': selected.size.includes(facet.value) }"
              :aria-pressed="selected.size.includes(facet.value)"
              @click="toggle('size', facet.value)"
            >
              {{ facet.label }}
            </button>
          </li>
        </ul>
      </FilterGroup>

      <FilterGroup v-model:open="openGroups.price" title="Fiyat">
        <form class="filters__price" novalidate @submit.prevent="applyPrice">
          <label class="visually-hidden" for="filter-min">En düşük fiyat</label>
          <AppInput id="filter-min" v-model="minPrice" inputmode="numeric" :placeholder="`En az ${Math.floor(facets.price.min)}`" size="sm" />
          <span aria-hidden="true">–</span>
          <label class="visually-hidden" for="filter-max">En yüksek fiyat</label>
          <AppInput id="filter-max" v-model="maxPrice" inputmode="numeric" :placeholder="`En çok ${Math.ceil(facets.price.max)}`" size="sm" />
          <AppButton type="submit" size="sm" variant="secondary">Uygula</AppButton>
        </form>
        <p v-if="priceError" class="filters__error" role="alert">{{ priceError }}</p>
      </FilterGroup>

      <FilterGroup v-model:open="openGroups.sale" title="Fırsatlar">
        <AppCheckbox v-model="onSale">Yalnızca indirimli ürünler</AppCheckbox>
      </FilterGroup>
    </template>
  </div>
</template>

<style scoped>
.filters__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--c-line);
}

.filters__title {
  font-size: 16px;
  font-weight: 600;
}

.filters__clear {
  padding: 0;
  background: none;
  border: 0;
  font-size: 13px;
  text-decoration: underline;
}

.filters__loading {
  display: flex;
  justify-content: center;
  padding: 24px 0;
}

.filters__list {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.filters__count {
  color: var(--c-muted);
}

.filters__colors {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.filters__sizes {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(56px, 1fr));
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.filters__sizes button {
  width: 100%;
  height: 40px;
  background: #fff;
  border: 0.8px solid var(--c-line);
  font-size: 13px;
}

.filters__sizes button.is-selected {
  color: #fff;
  background: var(--c-dark);
  border-color: var(--c-dark);
}

.filters__price {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: center;
  gap: 8px;
}

.filters__price .btn {
  grid-column: 1 / -1;
}

.filters__error {
  margin-top: 6px;
  color: var(--c-sale);
  font-size: 12px;
}
</style>
