// Katalog (Express API) tarafındaki ürün tipleri
export type Gender = 'kadin' | 'erkek' | 'cocuk' | 'unisex'

export type AgeGroup = 'bebek' | 'cocuk' | 'genc'

/** Yer tutucu görsel üreticisinin çizdiği ürün biçimi */
export type ProductShape =
  | 'low'
  | 'high'
  | 'slip'
  | 'mule'
  | 'sandal'
  | 'tee'
  | 'hoodie'
  | 'pants'
  | 'shorts'
  | 'jacket'
  | 'backpack'
  | 'bag'
  | 'cap'
  | 'beanie'
  | 'socks'
  | 'belt'

export type ProductBadge = 'Yeni' | 'Düşük Stok' | 'Tükendi' | 'Online Özel' | 'Çok Satan'

export interface ProductColor {
  name: string
  hex: string
}

export interface ProductSize {
  label: string
  stock: number
}

export interface ProductPalette {
  primary: string
  secondary: string
  sole: string
  pattern: 'plain' | 'checker' | 'stripe'
}

export interface Product {
  id: string
  slug: string
  name: string
  brandSlug: string
  categorySlugs: string[]
  type: string
  typeLabel: string
  gender: Gender
  ageGroup: AgeGroup | null
  price: number
  oldPrice: number | null
  discountRate: number
  color: ProductColor
  colorGroup: string
  variantCount: number
  sizes: ProductSize[]
  /** Ürün fotoğrafları (Unsplash Lisansı; bkz. server-api/data/photos.json) */
  images: string[]
  /** Ana fotoğrafın Unsplash kimliği */
  photoId?: string
  shape: ProductShape
  palette: ProductPalette
  badge: ProductBadge | null
  description: string
  features: string[]
  material: string
  rating: number
  reviewCount: number
  isNew: boolean
  isBestSeller: boolean
  tags: string[]
  createdAt: string
}

/** Liste kartlarında kullanılan hafif ürün özeti */
export type ProductSummary = Pick<
  Product,
  | 'id'
  | 'slug'
  | 'name'
  | 'price'
  | 'oldPrice'
  | 'discountRate'
  | 'images'
  | 'badge'
  | 'color'
  | 'variantCount'
  | 'typeLabel'
  | 'rating'
  | 'reviewCount'
>
