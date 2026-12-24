<script setup lang="ts">
// Organism: filtre paneli — orijinal sitedeki "Filtrele" panelinin bölümleri, aynı sırayla:
// Sıralama, Cinsiyet, Renk, Ürün Tipi, Kategori, Stok Durumu, Beden, Fiyat.
// Seçim hemen uygulanır. Sıralama tek seçimli (yuvarlak), diğerleri çok seçimlidir (kare kutu).
import type { FacetValue, Gender, ProductFacets, ProductGroup, ProductQuery, SortOption } from '~/types'

const props = defineProps<{ facets: ProductFacets | null; query: ProductQuery; sort: SortOption }>()
const emit = defineEmits<{ update: [patch: Partial<ProductQuery>]; sort: [value: SortOption] }>()

type ListKey = 'genders' | 'color' | 'group' | 'kind' | 'size'

const open = reactive({ sort: true, genders: false, color: false, group: false, kind: false, stock: false, size: false, price: false })
const sortOptions = SORT_OPTIONS

const selected = (key: ListKey): string[] => (props.query[key] as string[] | undefined) ?? []
const isSelected = (key: ListKey, value: string): boolean => selected(key).includes(value)
const countOf = (key: ListKey): number => selected(key).length

function toggle(key: ListKey, value: string): void {
  const list = selected(key)
  const next = list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
  const patch: Partial<ProductQuery> = {}
  if (key === 'genders') patch.genders = next.length ? (next as Gender[]) : undefined
  else if (key === 'group') patch.group = next.length ? (next as ProductGroup[]) : undefined
  else patch[key] = next.length ? next : undefined
  emit('update', patch)
}

const label = (facet: FacetValue): string => `${facet.label} (${facet.count})`

const inStock = computed(() => props.query.inStock === true)
const priceSelected = computed(() => (props.query.minPrice != null || props.query.maxPrice != null ? 1 : 0))
</script>

<template>
  <div class="filters">
    <FilterGroup v-model:open="open.sort" title="Sıralama">
      <ul class="filters__list">
        <li v-for="option in sortOptions" :key="option.value">
          <AppRadio :model-value="sort" name="listing-sort" :value="option.value" :label="option.label" @update:model-value="emit('sort', option.value)" />
        </li>
      </ul>
    </FilterGroup>

    <p v-if="!facets" class="filters__loading"><AppSpinner :size="20" /></p>

    <template v-else>
      <FilterGroup v-if="facets.genders.length" v-model:open="open.genders" title="Cinsiyet" :count="countOf('genders')">
        <ul class="filters__list">
          <li v-for="facet in facets.genders" :key="facet.value">
            <AppCheckbox :model-value="isSelected('genders', facet.value)" :label="label(facet)" @update:model-value="toggle('genders', facet.value)" />
          </li>
        </ul>
      </FilterGroup>

      <FilterGroup v-if="facets.colors.length" v-model:open="open.color" title="Renk" :count="countOf('color')">
        <ul class="filters__colors">
          <li v-for="facet in facets.colors" :key="facet.value">
            <button type="button" class="filters__color" :class="{ 'is-selected': isSelected('color', facet.value) }" :aria-pressed="isSelected('color', facet.value)" @click="toggle('color', facet.value)">
              <span class="filters__dot" :style="{ background: facet.hex }" aria-hidden="true"></span>
              <span class="filters__color-name">{{ facet.label }}</span>
            </button>
          </li>
        </ul>
      </FilterGroup>

      <FilterGroup v-if="facets.groups.length" v-model:open="open.group" title="Ürün Tipi" :count="countOf('group')">
        <ul class="filters__list">
          <li v-for="facet in facets.groups" :key="facet.value">
            <AppCheckbox :model-value="isSelected('group', facet.value)" :label="label(facet)" @update:model-value="toggle('group', facet.value)" />
          </li>
        </ul>
      </FilterGroup>

      <FilterGroup v-if="facets.kinds.length" v-model:open="open.kind" title="Kategori" :count="countOf('kind')">
        <ul class="filters__list">
          <li v-for="facet in facets.kinds" :key="facet.value">
            <AppCheckbox :model-value="isSelected('kind', facet.value)" :label="label(facet)" @update:model-value="toggle('kind', facet.value)" />
          </li>
        </ul>
      </FilterGroup>

      <FilterGroup v-model:open="open.stock" title="Stok Durumu" :count="inStock ? 1 : 0">
        <AppCheckbox :model-value="inStock" label="Stoğu Olanlar" @update:model-value="emit('update', { inStock: inStock ? undefined : true })" />
      </FilterGroup>

      <FilterGroup v-if="facets.sizes.length" v-model:open="open.size" title="Beden" :count="countOf('size')">
        <ul class="filters__sizes">
          <li v-for="facet in facets.sizes" :key="facet.value">
            <button type="button" :class="{ 'is-selected': isSelected('size', facet.value) }" :aria-pressed="isSelected('size', facet.value)" @click="toggle('size', facet.value)">
              {{ facet.label }}
            </button>
          </li>
        </ul>
      </FilterGroup>

      <FilterGroup v-model:open="open.price" title="Fiyat" :count="priceSelected">
        <PriceRange
          :min="facets.price.min"
          :max="facets.price.max"
          :low="query.minPrice ?? null"
          :high="query.maxPrice ?? null"
          @change="emit('update', { minPrice: $event.low, maxPrice: $event.high })"
        />
      </FilterGroup>
    </template>
  </div>
</template>

<style scoped>
.filters__loading {
  display: flex;
  justify-content: center;
  padding: 24px 0;
}

.filters__list {
  display: grid;
  gap: 12px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.filters__colors {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 12px 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.filters__color {
  display: grid;
  justify-items: center;
  gap: 6px;
  width: 100%;
  padding: 4px 0;
  color: var(--c-text);
  background: none;
  border: 0;
  font-size: 12px;
  line-height: 16px;
}

.filters__color-name {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.filters__color.is-selected {
  font-weight: 700;
}

.filters__dot {
  width: 24px;
  height: 24px;
  border: 1px solid var(--c-line);
  border-radius: 50%;
}

.is-selected .filters__dot {
  outline: 2px solid var(--c-text);
  outline-offset: 2px;
}

.filters__sizes {
  display: flex;
  flex-wrap: wrap;
  gap: 14px 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.filters__sizes button {
  min-width: 46px;
  height: 40px;
  padding: 0 12px;
  color: var(--c-text);
  background: var(--c-bg);
  border: 1px solid var(--c-line);
  font-size: 12px;
}

.filters__sizes button:hover {
  border-color: var(--c-text);
}

.filters__sizes button.is-selected {
  color: #fff;
  background: var(--c-dark);
  border-color: var(--c-text);
}
</style>
