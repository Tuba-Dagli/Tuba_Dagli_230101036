import type { ProductQuery } from './api'

export interface Campaign {
  slug: string
  title: string
  subtitle: string
  description: string
  banner: string
  badge: string
  filter: Pick<ProductQuery, 'onSale' | 'isNew' | 'bestSeller' | 'tag' | 'gender' | 'category' | 'brand' | 'collection'>
  startsAt: string
  endsAt: string
}

/** Menüden açılan liste sayfası (Kışa Hazır, Kadın › Kaykay, Outlet …) */
export interface Collection {
  slug: string
  title: string
  /** Tarayıcı sekmesindeki başlık */
  seoTitle: string
  breadcrumb: Array<{ label: string; to: string | null }>
  productIds: string[]
  /** Hedef sitede görünen toplam ürün sayısı (biliniyorsa) */
  totalCount: number | null
}

export type CollectionSummary = Omit<Collection, 'productIds'> & { productCount: number }

export interface Banner {
  id: string
  placement: 'home-hero' | 'home-promo' | 'announcement' | 'sport'
  title: string
  subtitle: string
  ctaLabel: string
  ctaLink: string
  image: string
  theme: 'light' | 'dark'
  /** İsteğe bağlı arka plan videosu (Mixkit Ücretsiz Lisansı); yoksa görsel gösterilir */
  video?: string
}
