<script setup lang="ts">
// Organism: filtre paneli — orijinal sitedeki "Filtrele" çekmecesinin bölümleri, aynı sırayla:
// Sıralama, Cinsiyet, Renk, Ürün Tipi, Kategori, Stok Durumu, Beden, Fiyat.
// Seçim hemen uygulanır (liste ve "Uygula (N)" sayısı güncellenir); çekmecenin alt düğmeleri ProductListing'dedir.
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
          <button type="button" class="filters__item" :class="{ 'is-selected': sort === option.value }" :aria-pressed="sort === option.value" @click="emit('sort', option.value)">
            {{ option.label }}
          </button>
        </li>
      </ul>
    </FilterGroup>

    <p v-if="!facets" class="filters__loading"><AppSpinner :size="20" /></p>

    <template v-else>
      <FilterGroup v-if="facets.genders.length" v-model:open="open.genders" title="Cinsiyet" :count="countOf('genders')">
        <ul class="filters__list">
          <li v-for="facet in facets.genders" :key="facet.value">
            <button type="button" class="filters__item" :class="{ 'is-selected': isSelected('genders', facet.value) }" :aria-pressed="isSelected('genders', facet.value)" @click="toggle('genders', facet.value)">
              {{ label(facet) }}
            </button>
          </li>
        </ul>
      </FilterGroup>

      <FilterGroup v-if="facets.colors.length" v-model:open="open.color" title="Renk" :count="countOf('color')">
        <ul class="filters__colors">
          <li v-for="facet in facets.colors" :key="facet.value">
            <button type="button" class="filters__color" :class="{ 'is-selected': isSelected('color', facet.value) }" :aria-pressed="isSelected('color', facet.value)" @click="toggle('color', facet.value)">
              <span class="filters__dot" :style="{ background: facet.hex }" aria-hidden="true"></span>
              {{ facet.label }}
            </button>
          </li>
        </ul>
      </FilterGroup>

      <FilterGroup v-if="facets.groups.length" v-model:open="open.group" title="Ürün Tipi" :count="countOf('group')">
        <ul class="filters__list">
          <li v-for="facet in facets.groups" :key="facet.value">
            <button type="button" class="filters__item" :class="{ 'is-selected': isSelected('group', facet.value) }" :aria-pressed="isSelected('group', facet.value)" @click="toggle('group', facet.value)">
              {{ label(facet) }}
            </button>
          </li>
        </ul>
      </FilterGroup>

      <FilterGroup v-if="facets.kinds.length" v-model:open="open.kind" title="Kategori" :count="countOf('kind')">
        <ul class="filters__list">
          <li v-for="facet in facets.kinds" :key="facet.value">
            <button type="button" class="filters__item" :class="{ 'is-selected': isSelected('kind', facet.value) }" :aria-pressed="isSelected('kind', facet.value)" @click="toggle('kind', facet.value)">
              {{ label(facet) }}
            </button>
          </li>
        </ul>
      </FilterGroup>

      <FilterGroup v-model:open="open.stock" title="Stok Durumu" :count="inStock ? 1 : 0">
        <button type="button" class="filters__item" :class="{ 'is-selected': inStock }" :aria-pressed="inStock" @click="emit('update', { inStock: inStock ? undefined : true })">
          Stoğu Olanlar
        </button>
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
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.filters__item {
  padding: 6px 0;
  color: var(--c-text);
  background: none;
  border: 0;
  font-size: 14px;
  line-height: 20px;
  text-align: left;
}

.filters__item:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.filters__item.is-selected {
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.filters__colors {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.filters__color {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 6px 8px;
  color: var(--c-text);
  background: var(--c-surface-2);
  border: 1px solid transparent;
  font-size: 14px;
  text-align: left;
}

.filters__color.is-selected {
  border-color: var(--c-text);
  font-weight: 600;
}

.filters__dot {
  width: 20px;
  height: 20px;
  border: 1px solid var(--c-line);
  border-radius: 50%;
  flex-shrink: 0;
}

.filters__sizes {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.filters__sizes button {
  width: 100%;
  height: 40px;
  color: var(--c-text);
  background: var(--c-bg);
  border: 1px solid var(--c-line-strong);
  border-radius: 2px;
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
