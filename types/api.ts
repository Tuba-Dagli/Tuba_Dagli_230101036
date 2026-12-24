import type { Gender, Product } from './product'

export type SortOption = 'recommended' | 'newest' | 'price-asc' | 'price-desc' | 'discount' | 'rating' | 'bestseller' | 'relevance'

/** Filtre panelindeki "Ürün Tipi": ürünün ana grubu */
export type ProductGroup = 'ayakkabi' | 'giyim' | 'aksesuar'

/** Ürün listeleme ve arama uçlarının ortak sorgu parametreleri */
export interface ProductQuery {
  q?: string
  category?: string
  brand?: string
  gender?: Gender
  type?: string[]
  color?: string[]
  size?: string[]
  /** Filtre panelindeki "Cinsiyet" (çoklu seçim) */
  genders?: Gender[]
  /** Filtre panelindeki "Ürün Tipi": ayakkabi, giyim, aksesuar */
  group?: ProductGroup[]
  /** Filtre panelindeki "Kategori": canta, corap, sapka, tisort … */
  kind?: string[]
  /** "Stok Durumu › Stoğu Olanlar" */
  inStock?: boolean
  minPrice?: number
  maxPrice?: number
  onSale?: boolean
  isNew?: boolean
  bestSeller?: boolean
  tag?: string
  /** Liste sayfası (koleksiyon) kimliği: yalnızca o sayfanın ürünleri, sayfadaki sırayla */
  collection?: string
  ids?: string[]
  sort?: SortOption
  page?: number
  limit?: number
}

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
}

export interface FacetValue {
  value: string
  label: string
  count: number
}

export interface ProductFacets {
  types: FacetValue[]
  colors: Array<FacetValue & { hex: string }>
  sizes: FacetValue[]
  brands: FacetValue[]
  genders: FacetValue[]
  groups: FacetValue[]
  kinds: FacetValue[]
  /** Stoğu olan ürün sayısı */
  inStock: number
  price: { min: number; max: number }
}

export interface ApiResponse<T> {
  data: T
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: PaginationMeta
}

export interface ProductListResponse extends PaginatedResponse<Product> {
  facets: ProductFacets
}

export type ApiErrorCode = 'BAD_REQUEST' | 'NOT_FOUND' | 'INTERNAL_ERROR'

export interface ApiErrorBody {
  error: {
    code: ApiErrorCode
    message: string
    status: number
  }
}

export interface SearchSuggestion {
  type: 'product' | 'category' | 'brand' | 'query'
  label: string
  to: string
  image?: string
}
