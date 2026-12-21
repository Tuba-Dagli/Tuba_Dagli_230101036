// GET /api/health, /api/faq, /api/shipping-options, /api/content/sports/:slug,
//     /api/content/gift-guide, /api/content/gift-guide/:slug
import { Router } from 'express'
import type { ApiResponse, ContentPage, ContentSection, FaqItem, GiftGuide, GiftLook, Product, ShippingOption } from '../../types'
import { findProduct, withMedia } from '../lib/catalog'
import { db } from '../lib/db'
import { notFound } from '../lib/errors'
import { originOf, queryOf } from '../lib/http'

export const contentRouter = Router()

contentRouter.get('/health', (_req, res) => {
  res.json({ data: { status: 'ok', products: db.products.length, uptime: Math.round(process.uptime()) } })
})

contentRouter.get('/faq', (req, res) => {
  const category = queryOf(req).category
  const body: ApiResponse<FaqItem[]> = {
    data: db.faq.filter((item) => (typeof category === 'string' ? item.category === category : true))
  }
  res.json(body)
})

contentRouter.get('/shipping-options', (_req, res) => {
  const body: ApiResponse<ShippingOption[]> = { data: db.shipping }
  res.json(body)
})

// Bölümlerdeki ürün kimlikleri ürün kayıtlarına çevrilir (bulunamayan kimlik atlanır)
function productsOf(ids: string[], origin: string): Product[] {
  return ids.flatMap((id) => {
    const product = findProduct(id)
    return product ? [withMedia(product, origin)] : []
  })
}

function resolveSection(section: ContentSection, origin: string): ContentSection {
  if (section.type === 'product-shelf') return { ...section, products: productsOf(section.productIds, origin) }
  if (section.type === 'product-rail') {
    const products = productsOf(section.productIds, origin).map((product) => {
      const extra = section.overrides[product.id]
      if (!extra) return product
      return { ...product, name: extra.name ?? product.name, images: extra.image ? [extra.image, ...product.images.slice(1)] : product.images }
    })
    return { ...section, products }
  }
  return section
}

/** Aksiyon sporu sayfası ve alt sayfaları (Kaykay, BMX, Snow, Sörf …): bölümler sırayla, ürünler çözülmüş olarak */
contentRouter.get('/content/sports/:slug', (req, res) => {
  const page = db.contentPages.find((item) => item.slug === req.params.slug)
  if (!page) throw notFound('Spor sayfası')
  const origin = originOf(req)
  const body: ApiResponse<ContentPage> = { data: { ...page, sections: page.sections.map((section) => resolveSection(section, origin)) } }
  res.json(body)
})

/** Hediye rehberi giriş sayfası (hediye önerisi sayfalarının ürünleri olmadan) */
contentRouter.get('/content/gift-guide', (_req, res) => {
  const body: ApiResponse<GiftGuide> = { data: db.giftGuide }
  res.json(body)
})

/** Hediye önerisi sayfası: fotoğraftaki ürün noktaları ve alttaki şerit ürünleriyle */
contentRouter.get('/content/gift-guide/:slug', (req, res) => {
  const look = db.giftGuide.looks.find((item) => item.slug === req.params.slug)
  if (!look) throw notFound('Hediye önerisi')
  const origin = originOf(req)
  const body: ApiResponse<GiftLook> = {
    data: {
      ...look,
      hotspots: look.hotspots.flatMap((spot) => {
        const product = findProduct(spot.productId)
        return product ? [{ ...spot, product: withMedia(product, origin) }] : []
      }),
      shelf: productsOf(look.shelfIds, origin)
    }
  }
  res.json(body)
})
