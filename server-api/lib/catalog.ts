// Katalog iş mantığı: sorgu ayrıştırma, filtreleme, sıralama, sayfalama ve facet sayımları.
// Express'ten bağımsız saf fonksiyonlardır; tests/catalog.test.ts ile test edilir.
import type {
  Category,
  CategoryDetail,
  FacetValue,
  Gender,
  PaginationMeta,
  Product,
  ProductFacets,
  ProductGroup,
  ProductListResponse,
  ProductQuery,
  SearchSuggestion,
  SortOption
} from '../../types'
import { db } from './db'
import { badRequest, notFound } from './errors'

const SORTS: SortOption[] = ['recommended', 'newest', 'price-asc', 'price-desc', 'discount', 'rating', 'bestseller', 'relevance']
const GENDERS: Gender[] = ['kadin', 'erkek', 'cocuk', 'unisex']
const GROUPS: ProductGroup[] = ['ayakkabi', 'giyim', 'aksesuar']

const GENDER_LABELS: Record<Gender, string> = { kadin: 'Kadın', erkek: 'Erkek', cocuk: 'Çocuk', unisex: 'Unisex' }
const GROUP_LABELS: Record<ProductGroup, string> = { ayakkabi: 'Ayakkabı', giyim: 'Giyim', aksesuar: 'Aksesuar' }

/** Ürün biçimi (shape) → filtre panelindeki "Kategori" (orijinal sitedeki Çanta, Çorap, Şapka …) */
const KIND_BY_SHAPE: Record<string, { value: string; label: string }> = {
  low: { value: 'ayakkabi', label: 'Ayakkabı' },
  high: { value: 'ayakkabi', label: 'Ayakkabı' },
  slip: { value: 'ayakkabi', label: 'Ayakkabı' },
  sandal: { value: 'ayakkabi', label: 'Ayakkabı' },
  bag: { value: 'canta', label: 'Çanta' },
  backpack: { value: 'canta', label: 'Çanta' },
  socks: { value: 'corap', label: 'Çorap' },
  beanie: { value: 'sapka', label: 'Şapka' },
  cap: { value: 'sapka', label: 'Şapka' },
  tee: { value: 'tisort', label: 'Tişört' },
  hoodie: { value: 'sweatshirt', label: 'Sweatshirt' },
  jacket: { value: 'ceket', label: 'Ceket' },
  pants: { value: 'pantolon', label: 'Pantolon' },
  shorts: { value: 'sort', label: 'Şort' },
  belt: { value: 'kemer', label: 'Kemer' }
}

/** Ürünün ana grubu, kategori kimliklerinin sonekinden çıkarılır (kadin-ayakkabi → ayakkabi) */
export function productGroup(product: Product): ProductGroup | null {
  for (const categorySlug of product.categorySlugs) {
    const match = GROUPS.find((group) => categorySlug === group || categorySlug.endsWith(`-${group}`))
    if (match) return match
  }
  return null
}

export function productKind(product: Product): { value: string; label: string } | null {
  return KIND_BY_SHAPE[product.shape] ?? null
}

/** Ürün rengi → filtre panelindeki renk ailesi (orijinal sitedeki Siyah, Beyaz, Mavi, Yeşil, Bej …) */
const COLOR_FAMILIES: Record<string, { value: string; label: string; hex: string }> = {
  '#1b1b1b': { value: 'siyah', label: 'Siyah', hex: '#000000' },
  '#f2efe8': { value: 'beyaz', label: 'Beyaz', hex: '#ffffff' },
  '#2f5d9b': { value: 'mavi', label: 'Mavi', hex: '#283e8d' },
  '#a9c7e8': { value: 'mavi', label: 'Mavi', hex: '#283e8d' },
  '#1f2a44': { value: 'lacivert', label: 'Lacivert', hex: '#1f2a44' },
  '#5b6b3a': { value: 'yesil', label: 'Yeşil', hex: '#528966' },
  '#b07a3c': { value: 'bej', label: 'Bej', hex: '#d8c3a5' },
  '#8a6a4a': { value: 'kahverengi', label: 'Kahverengi', hex: '#7b5137' },
  '#7d7d7d': { value: 'gri', label: 'Gri', hex: '#8c8c8c' },
  '#9a9a9a': { value: 'gri', label: 'Gri', hex: '#8c8c8c' },
  '#3c3c3c': { value: 'gri', label: 'Gri', hex: '#8c8c8c' },
  '#b3261e': { value: 'kirmizi', label: 'Kırmızı', hex: '#c8102e' },
  '#6d1f2b': { value: 'bordo', label: 'Bordo', hex: '#6d1f2b' },
  '#e8a3b8': { value: 'pembe', label: 'Pembe', hex: '#e8a3b8' },
  '#7b5aa6': { value: 'mor', label: 'Mor', hex: '#7b5aa6' },
  '#d9a62e': { value: 'sari', label: 'Sarı', hex: '#f1c232' },
  '#e07a2e': { value: 'turuncu', label: 'Turuncu', hex: '#e07a2e' }
}

export function colorFamily(product: Product): { value: string; label: string; hex: string } {
  return COLOR_FAMILIES[product.color.hex.toLowerCase()] ?? { value: slug(product.color.name), label: product.color.name, hex: product.color.hex }
}

const hasStock = (product: Product): boolean => product.sizes.some((size) => size.stock > 0)
export const DEFAULT_LIMIT = 24
export const MAX_LIMIT = 60

const TR_MAP: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', i̇: 'i' }

/** Türkçe karakterleri sadeleştirip küçük harfe çevirir: "Kırmızı" → "kirmizi" */
export function normalize(text: string): string {
  return text
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşü]|i̇/g, (ch) => TR_MAP[ch] ?? ch)
    .trim()
}

/** Aramada tire ile boşluk aynı sayılır: "knu-skool" → "knu skool" */
const searchText = (text: string): string => normalize(text).replace(/[-_/]+/g, ' ').trim()

const slug = (text: string): string => normalize(text).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// ------------------------------------------------------------------ sorgu ayrıştırma

type RawQuery = Record<string, unknown>

function text(raw: RawQuery, key: string): string | undefined {
  const value = raw[key]
  const first = Array.isArray(value) ? value[0] : value
  return typeof first === 'string' && first.trim() !== '' ? first.trim() : undefined
}

function list(raw: RawQuery, key: string): string[] | undefined {
  const value = text(raw, key)
  if (!value) return undefined
  const items = value.split(',').map((item) => item.trim()).filter(Boolean)
  return items.length ? items : undefined
}

function positiveInt(raw: RawQuery, key: string): number | undefined {
  const value = text(raw, key)
  if (value === undefined) return undefined
  const parsed = Number(value)
  if (!Number.isInteger(parsed) || parsed < 1) throw badRequest(`"${key}" pozitif bir tam sayı olmalıdır.`)
  return parsed
}

function price(raw: RawQuery, key: string): number | undefined {
  const value = text(raw, key)
  if (value === undefined) return undefined
  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed < 0) throw badRequest(`"${key}" geçerli bir fiyat olmalıdır.`)
  return parsed
}

function bool(raw: RawQuery, key: string): boolean | undefined {
  const value = text(raw, key)
  if (value === undefined) return undefined
  if (value === 'true' || value === '1') return true
  if (value === 'false' || value === '0') return false
  throw badRequest(`"${key}" true veya false olmalıdır.`)
}

/** Express req.query → doğrulanmış ProductQuery. Geçersiz değerlerde 400 fırlatır. */
export function parseProductQuery(raw: RawQuery): ProductQuery {
  const sort = text(raw, 'sort')
  if (sort && !SORTS.includes(sort as SortOption)) {
    throw badRequest(`"sort" şu değerlerden biri olmalıdır: ${SORTS.join(', ')}.`)
  }
  const gender = text(raw, 'gender')
  if (gender && !GENDERS.includes(gender as Gender)) {
    throw badRequest(`"gender" şu değerlerden biri olmalıdır: ${GENDERS.join(', ')}.`)
  }
  const limit = positiveInt(raw, 'limit')
  if (limit && limit > MAX_LIMIT) throw badRequest(`"limit" en fazla ${MAX_LIMIT} olabilir.`)
  const genders = list(raw, 'genders')
  if (genders?.some((item) => !GENDERS.includes(item as Gender))) {
    throw badRequest(`"genders" şu değerlerden oluşmalıdır: ${GENDERS.join(', ')}.`)
  }
  const group = list(raw, 'group')
  if (group?.some((item) => !GROUPS.includes(item as ProductGroup))) {
    throw badRequest(`"group" şu değerlerden oluşmalıdır: ${GROUPS.join(', ')}.`)
  }
  const minPrice = price(raw, 'minPrice')
  const maxPrice = price(raw, 'maxPrice')
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    throw badRequest('"minPrice", "maxPrice" değerinden büyük olamaz.')
  }
  return {
    q: text(raw, 'q'),
    category: text(raw, 'category'),
    brand: text(raw, 'brand'),
    gender: gender as Gender | undefined,
    type: list(raw, 'type'),
    color: list(raw, 'color'),
    size: list(raw, 'size'),
    genders: genders as Gender[] | undefined,
    group: group as ProductGroup[] | undefined,
    kind: list(raw, 'kind'),
    inStock: bool(raw, 'inStock'),
    minPrice,
    maxPrice,
    onSale: bool(raw, 'onSale'),
    isNew: bool(raw, 'isNew'),
    bestSeller: bool(raw, 'bestSeller'),
    tag: text(raw, 'tag'),
    collection: text(raw, 'collection'),
    ids: list(raw, 'ids'),
    sort: (sort as SortOption | undefined) ?? 'recommended',
    page: positiveInt(raw, 'page') ?? 1,
    limit: limit ?? DEFAULT_LIMIT
  }
}

// ------------------------------------------------------------------ kategori yardımcıları

export function categoryWithDescendants(categorySlug: string): string[] {
  const result = [categorySlug]
  for (const category of db.categories) {
    if (category.parentSlug === categorySlug) result.push(...categoryWithDescendants(category.slug))
  }
  return result
}

export function getCategoryDetail(categorySlug: string): CategoryDetail | null {
  const category = db.categories.find((item) => item.slug === categorySlug)
  if (!category) return null
  const breadcrumb: Array<Pick<Category, 'slug' | 'name'>> = []
  let current: Category | undefined = category
  while (current) {
    breadcrumb.unshift({ slug: current.slug, name: current.name })
    const parent: string | null = current.parentSlug
    current = parent ? db.categories.find((item) => item.slug === parent) : undefined
  }
  return {
    ...category,
    children: db.categories.filter((item) => item.parentSlug === category.slug).sort((a, b) => a.order - b.order),
    breadcrumb
  }
}

// ------------------------------------------------------------------ filtreleme

function searchable(product: Product): string {
  const brand = db.brands.find((item) => item.slug === product.brandSlug)?.name ?? ''
  return searchText([product.name, product.typeLabel, product.color.name, brand, product.material, ...product.tags].join(' '))
}

function matchesGender(product: Product, gender: Gender): boolean {
  if (product.gender === gender) return true
  return product.gender === 'unisex' && (gender === 'kadin' || gender === 'erkek')
}

/** Kullanıcının panelden seçtiği filtreler (facet'ler bunlar uygulanmadan sayılır) */
/** Koleksiyondaki ürünlerin sırası (id → sıra); koleksiyon yoksa 404 */
export function collectionOrder(collectionSlug: string): Map<string, number> {
  const collection = db.collections.find((item) => item.slug === collectionSlug)
  if (!collection) throw notFound('Liste sayfası')
  return new Map(collection.productIds.map((id, index) => [id, index]))
}

export function filterProducts(products: Product[], query: ProductQuery, skipPanel = false): Product[] {
  const categories = query.category ? new Set(categoryWithDescendants(query.category)) : null
  const inCollection = query.collection ? collectionOrder(query.collection) : null
  const tokens = query.q ? normalize(query.q).split(/\s+/).map(searchText).filter(Boolean) : []
  const colors = query.color?.map(slug)
  return products.filter((product) => {
    if (categories && !product.categorySlugs.some((item) => categories.has(item))) return false
    if (query.brand && product.brandSlug !== query.brand) return false
    if (query.gender && !matchesGender(product, query.gender)) return false
    if (query.onSale && !product.oldPrice) return false
    if (query.isNew && !product.isNew) return false
    if (query.bestSeller && !product.isBestSeller) return false
    if (query.tag && !product.tags.includes(query.tag)) return false
    if (query.ids && !query.ids.includes(product.id)) return false
    if (inCollection && !inCollection.has(product.id)) return false
    if (tokens.length) {
      const haystack = searchable(product)
      if (!tokens.every((token) => haystack.includes(token))) return false
    }
    if (skipPanel) return true
    if (query.type && !query.type.includes(product.type)) return false
    if (query.genders && !query.genders.includes(product.gender)) return false
    if (query.group) {
      const group = productGroup(product)
      if (!group || !query.group.includes(group)) return false
    }
    if (query.kind) {
      const kind = productKind(product)
      if (!kind || !query.kind.includes(kind.value)) return false
    }
    if (query.inStock && !hasStock(product)) return false
    if (colors && !colors.includes(colorFamily(product).value) && !colors.includes(slug(product.color.name))) return false
    if (query.size && !product.sizes.some((size) => query.size?.includes(size.label) && size.stock > 0)) return false
    if (query.minPrice !== undefined && product.price < query.minPrice) return false
    if (query.maxPrice !== undefined && product.price > query.maxPrice) return false
    return true
  })
}

// ------------------------------------------------------------------ sıralama

const popularity = (product: Product): number =>
  (product.isBestSeller ? 1000 : 0) + product.rating * Math.log10(product.reviewCount + 10) * 10

export function sortProducts(products: Product[], sort: SortOption = 'recommended'): Product[] {
  const sorted = [...products]
  const byId = (a: Product, b: Product): number => a.id.localeCompare(b.id)
  switch (sort) {
    case 'newest':
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || byId(a, b))
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price || byId(a, b))
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price || byId(a, b))
    case 'discount':
      return sorted.sort((a, b) => b.discountRate - a.discountRate || byId(a, b))
    case 'bestseller':
      return sorted.sort((a, b) => Number(b.isBestSeller) - Number(a.isBestSeller) || b.reviewCount - a.reviewCount || byId(a, b))
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount || byId(a, b))
    default:
      return sorted.sort((a, b) => popularity(b) - popularity(a) || byId(a, b))
  }
}

// ------------------------------------------------------------------ sayfalama ve facet'ler

export function paginate<T>(items: T[], page = 1, limit = DEFAULT_LIMIT): { items: T[]; meta: PaginationMeta } {
  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / limit))
  const start = (page - 1) * limit
  return { items: items.slice(start, start + limit), meta: { page, limit, total, totalPages } }
}

function countBy(products: Product[], pick: (product: Product) => Array<{ value: string; label: string }>): FacetValue[] {
  const counts = new Map<string, FacetValue>()
  for (const product of products) {
    for (const { value, label } of pick(product)) {
      const current = counts.get(value)
      counts.set(value, { value, label, count: (current?.count ?? 0) + 1 })
    }
  }
  return [...counts.values()]
}

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'STD']
const sizeRank = (label: string): number => {
  const index = SIZE_ORDER.indexOf(label)
  if (index >= 0) return 1000 + index
  const numeric = Number.parseFloat(label)
  return Number.isFinite(numeric) ? numeric : 2000
}

export function buildFacets(products: Product[]): ProductFacets {
  const prices = products.map((product) => product.price)
  return {
    types: countBy(products, (p) => [{ value: p.type, label: p.typeLabel }]).sort((a, b) => b.count - a.count),
    colors: countBy(products, (p) => {
      const family = colorFamily(p)
      return [{ value: family.value, label: family.label }]
    })
      .map((facet) => ({ ...facet, hex: Object.values(COLOR_FAMILIES).find((family) => family.value === facet.value)?.hex ?? '#ccc' }))
      .sort((a, b) => b.count - a.count),
    sizes: countBy(products, (p) => p.sizes.filter((s) => s.stock > 0).map((s) => ({ value: s.label, label: s.label }))).sort(
      (a, b) => sizeRank(a.value) - sizeRank(b.value)
    ),
    brands: countBy(products, (p) => [
      { value: p.brandSlug, label: db.brands.find((b) => b.slug === p.brandSlug)?.name ?? p.brandSlug }
    ]).sort((a, b) => b.count - a.count),
    genders: countBy(products, (p) => [{ value: p.gender, label: GENDER_LABELS[p.gender] }]).sort((a, b) => b.count - a.count),
    groups: countBy(products, (p) => {
      const group = productGroup(p)
      return group ? [{ value: group, label: GROUP_LABELS[group] }] : []
    }).sort((a, b) => b.count - a.count),
    kinds: countBy(products, (p) => {
      const kind = productKind(p)
      return kind ? [kind] : []
    }).sort((a, b) => b.count - a.count),
    inStock: products.filter(hasStock).length,
    price: { min: prices.length ? Math.floor(Math.min(...prices)) : 0, max: prices.length ? Math.ceil(Math.max(...prices)) : 0 }
  }
}

// ------------------------------------------------------------------ görsel adresleri

/** JSON'daki göreli /media/... yollarını isteğin geldiği API adresine göre mutlak yapar */
/** Göreli "/media/…" adreslerinin önüne köken ekler; tam adresler (ör. fotoğraf bağlantıları) olduğu gibi kalır. */
export function mediaPath(path: string, origin: string): string {
  return path.startsWith('/media/') ? `${origin}${path}` : path
}

export function withMedia(product: Product, origin: string): Product {
  return { ...product, images: product.images.map((path) => mediaPath(path, origin)) }
}

// ------------------------------------------------------------------ uç fonksiyonları

export function listProducts(query: ProductQuery, origin: string): ProductListResponse {
  const base = filterProducts(db.products, query, true)
  const filtered = filterProducts(base, query)
  // Liste sayfalarında "Önerilen" sıralama hedef sitedeki sırayı korur
  const order = query.collection && query.sort === 'recommended' ? collectionOrder(query.collection) : null
  const sorted = order
    ? [...filtered].sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0))
    : sortProducts(filtered, query.sort)
  const { items, meta } = paginate(sorted, query.page, query.limit)
  return { data: items.map((product) => withMedia(product, origin)), meta, facets: buildFacets(base) }
}

export function findProduct(idOrSlug: string): Product | undefined {
  return db.products.find((product) => product.id === idOrSlug || product.slug === idOrSlug)
}

export function getVariants(product: Product): Product[] {
  return db.products.filter((item) => item.colorGroup === product.colorGroup)
}

export function getSimilar(product: Product, limit = 8): Product[] {
  const score = (item: Product): number =>
    (item.type === product.type ? 4 : 0) +
    (item.brandSlug === product.brandSlug ? 2 : 0) +
    (item.gender === product.gender ? 1 : 0) +
    item.tags.filter((tag) => product.tags.includes(tag)).length
  return db.products
    .filter((item) => item.colorGroup !== product.colorGroup)
    .map((item) => ({ item, score: score(item) }))
    .sort((a, b) => b.score - a.score || a.item.id.localeCompare(b.item.id))
    .slice(0, limit)
    .map(({ item }) => item)
}

export function searchSuggestions(q: string, origin: string): SearchSuggestion[] {
  const needle = searchText(q)
  if (needle.length < 2) return []
  const suggestions: SearchSuggestion[] = []
  for (const category of db.categories) {
    if (searchText(category.name).includes(needle)) {
      suggestions.push({ type: 'category', label: category.name, to: `/kategori/${category.slug}` })
    }
  }
  for (const brand of db.brands) {
    if (searchText(brand.name).includes(needle)) {
      const label = normalize(brand.name).includes('seri') ? brand.name : `${brand.name} serisi`
      suggestions.push({ type: 'brand', label, to: `/marka/${brand.slug}` })
    }
  }
  const seenGroups = new Set<string>()
  for (const product of sortProducts(filterProducts(db.products, { q }), 'recommended')) {
    if (seenGroups.has(product.colorGroup)) continue
    seenGroups.add(product.colorGroup)
    suggestions.push({
      type: 'product',
      label: product.name,
      to: `/urun/${product.slug}`,
      image: mediaPath(product.images[0] ?? '', origin)
    })
    if (seenGroups.size >= 6) break
  }
  return suggestions.slice(0, 10)
}
