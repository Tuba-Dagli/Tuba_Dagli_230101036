// Yerel JSON veri kaynağı — sunucu açılırken bir kez okunur.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Banner, Brand, Campaign, Category, Collection, ContentPage, FaqItem, GiftGuide, Product, ShippingOption, Shop } from '../../types'

const dataDir = fileURLToPath(new URL('../data/', import.meta.url))

function load<T>(name: string): T {
  return JSON.parse(readFileSync(`${dataDir}${name}.json`, 'utf-8')) as T
}

export const db = {
  products: load<Product[]>('products'),
  categories: load<Category[]>('categories'),
  brands: load<Brand[]>('brands'),
  campaigns: load<Campaign[]>('campaigns'),
  collections: load<Collection[]>('collections'),
  banners: load<Banner[]>('banners'),
  shops: load<Shop[]>('shops'),
  faq: load<FaqItem[]>('faq'),
  shipping: load<ShippingOption[]>('shipping'),
  contentPages: load<ContentPage[]>('content-pages'),
  giftGuide: load<GiftGuide>('gift-guide')
}

export type Database = typeof db
