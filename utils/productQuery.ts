// URL sorgusu (route.query) ↔ ProductQuery dönüşümleri: filtreler adres çubuğunda tutulur,
// böylece SSR, geri/ileri ve paylaşılan bağlantılar aynı listeyi gösterir.
import type { LocationQuery, LocationQueryRaw } from 'vue-router'
import type { Gender, ProductGroup, ProductQuery, SortOption } from '~/types'

const SORTS: SortOption[] = ['recommended', 'newest', 'price-asc', 'price-desc', 'discount', 'rating', 'bestseller', 'relevance']
const GENDERS: Gender[] = ['kadin', 'erkek', 'cocuk', 'unisex']
const GROUPS: ProductGroup[] = ['ayakkabi', 'giyim', 'aksesuar']

function first(value: LocationQuery[string]): string | undefined {
  if (Array.isArray(value)) return value[0] ?? undefined
  return value ?? undefined
}

function list(value: LocationQuery[string]): string[] | undefined {
  const text = first(value)
  if (!text) return undefined
  const items = text.split(',').map((item) => item.trim()).filter(Boolean)
  return items.length ? items : undefined
}

function num(value: LocationQuery[string]): number | undefined {
  const text = first(value)
  if (!text) return undefined
  const parsed = Number(text)
  return Number.isFinite(parsed) ? parsed : undefined
}

export function queryToProductQuery(query: LocationQuery): ProductQuery {
  const sort = first(query.sirala) as SortOption | undefined
  const gender = first(query.cinsiyet) as Gender | undefined
  return {
    q: first(query.q),
    gender: gender && GENDERS.includes(gender) ? gender : undefined,
    tag: first(query.etiket),
    type: list(query.tip),
    color: list(query.renk),
    size: list(query.beden),
    genders: list(query.cins)?.filter((item): item is Gender => GENDERS.includes(item as Gender)),
    group: list(query.grup)?.filter((item): item is ProductGroup => GROUPS.includes(item as ProductGroup)),
    kind: list(query.kategori),
    inStock: first(query.stok) === '1' ? true : undefined,
    minPrice: num(query.min),
    maxPrice: num(query.max),
    onSale: first(query.indirim) === '1' ? true : undefined,
    sort: sort && SORTS.includes(sort) ? sort : undefined,
    page: num(query.sayfa)
  }
}

export function productQueryToQuery(input: ProductQuery): LocationQueryRaw {
  const out: LocationQueryRaw = {}
  if (input.q) out.q = input.q
  if (input.gender) out.cinsiyet = input.gender
  if (input.tag) out.etiket = input.tag
  if (input.type?.length) out.tip = input.type.join(',')
  if (input.color?.length) out.renk = input.color.join(',')
  if (input.size?.length) out.beden = input.size.join(',')
  if (input.genders?.length) out.cins = input.genders.join(',')
  if (input.group?.length) out.grup = input.group.join(',')
  if (input.kind?.length) out.kategori = input.kind.join(',')
  if (input.inStock) out.stok = '1'
  if (input.minPrice != null) out.min = String(input.minPrice)
  if (input.maxPrice != null) out.max = String(input.maxPrice)
  if (input.onSale) out.indirim = '1'
  if (input.sort && input.sort !== 'recommended') out.sirala = input.sort
  if (input.page && input.page > 1) out.sayfa = String(input.page)
  return out
}

/** API'ye gidecek düz sorgu nesnesi (diziler virgülle birleştirilir) */
export function productQueryToApi(input: ProductQuery): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {}
  for (const [key, value] of Object.entries(input)) {
    if (value === undefined || value === null || value === '') continue
    if (Array.isArray(value)) {
      if (value.length) out[key] = value.join(',')
    } else if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      out[key] = value
    }
  }
  return out
}

/** Orijinal sitedeki filtre panelinin "Sıralama" seçenekleri, aynı sırayla */
export const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: 'recommended', label: 'Önerilen Sıralama' },
  { value: 'price-asc', label: 'Artan Fiyat' },
  { value: 'price-desc', label: 'Azalan Fiyat' },
  { value: 'newest', label: 'Yeni Gelenler' },
  { value: 'bestseller', label: 'Çok Satanlar' },
  { value: 'discount', label: 'İndirime Göre' },
  { value: 'relevance', label: 'En Alakalı' }
]

/** Sabit sayfa filtrelerinin (kategori, kampanya…) üzerine URL'deki tanımlı alanları yazar */
export function mergeProductQuery(base: ProductQuery, override: ProductQuery): ProductQuery {
  const result: ProductQuery = { ...base }
  for (const key of Object.keys(override) as Array<keyof ProductQuery>) {
    if (override[key] !== undefined) Object.assign(result, { [key]: override[key] })
  }
  return result
}

/** Filtre ya da sıralama alanlarından biri dolu mu? (arama metni sayılmaz) */
export function hasActiveFilters(query: ProductQuery): boolean {
  return Boolean(
    query.type?.length ||
      query.color?.length ||
      query.size?.length ||
      query.genders?.length ||
      query.group?.length ||
      query.kind?.length ||
      query.inStock ||
      query.minPrice != null ||
      query.maxPrice != null ||
      query.onSale ||
      query.gender ||
      query.tag
  )
}
