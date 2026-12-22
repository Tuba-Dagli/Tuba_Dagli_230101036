import { describe, expect, it } from 'vitest'
import { HttpError } from '../server-api/lib/errors'
import { buildFacets, filterProducts, findProduct, listProducts, mediaPath, paginate, parseProductQuery, searchSuggestions, sortProducts } from '../server-api/lib/catalog'
import { db } from '../server-api/lib/db'

const ORIGIN = 'http://localhost:3001'

describe('katalog verisi', () => {
  it('asgari sayıları karşılar', () => {
    expect(db.products.length).toBeGreaterThanOrEqual(100)
    expect(db.categories.length).toBeGreaterThanOrEqual(10)
    expect(db.brands.length).toBeGreaterThanOrEqual(8)
  })
})

describe('parseProductQuery', () => {
  it('varsayılan sayfa ve sıralamayı atar', () => {
    const query = parseProductQuery({})
    expect(query.page).toBe(1)
    expect(query.sort).toBe('recommended')
  })

  it('virgüllü listeleri diziye çevirir', () => {
    expect(parseProductQuery({ color: 'siyah,beyaz' }).color).toEqual(['siyah', 'beyaz'])
  })

  it('geçersiz değerlerde 400 fırlatır', () => {
    expect(() => parseProductQuery({ sort: 'bilinmeyen' })).toThrow(HttpError)
    expect(() => parseProductQuery({ page: '0' })).toThrow(HttpError)
    expect(() => parseProductQuery({ minPrice: '500', maxPrice: '100' })).toThrow(HttpError)
  })
})

describe('filtreleme, sıralama, sayfalama', () => {
  it('kategori filtresi alt kategorileri kapsar', () => {
    const result = filterProducts(db.products, { category: 'cocuk' })
    expect(result.length).toBeGreaterThan(0)
    expect(result.every((p) => p.categorySlugs.some((slug) => slug.startsWith('cocuk')))).toBe(true)
  })

  it('aramada tire ile boşluğu aynı sayar', () => {
    const hyphen = filterProducts(db.products, { q: 'knu-skool' })
    expect(hyphen.length).toBeGreaterThan(0)
    expect(hyphen).toEqual(filterProducts(db.products, { q: 'knu skool' }))
    expect(searchSuggestions('knu-skool', '').some((item) => item.type === 'product')).toBe(true)
  })

  it('fiyat aralığı uygulanır', () => {
    const result = filterProducts(db.products, { minPrice: 1000, maxPrice: 2000 })
    expect(result.every((p) => p.price >= 1000 && p.price <= 2000)).toBe(true)
  })

  it('artan fiyata göre sıralar', () => {
    const prices = sortProducts(db.products, 'price-asc').map((p) => p.price)
    expect(prices).toEqual([...prices].sort((a, b) => a - b))
  })

  it('sayfalama meta bilgisini hesaplar', () => {
    const { items, meta } = paginate(db.products, 2, 10)
    expect(items).toHaveLength(10)
    expect(meta.totalPages).toBe(Math.ceil(db.products.length / 10))
  })

  it('facet sayıları toplam ürün sayısıyla tutarlıdır', () => {
    const facets = buildFacets(db.products)
    const typeTotal = facets.types.reduce((sum, facet) => sum + facet.count, 0)
    expect(typeTotal).toBe(db.products.length)
  })

  it('cinsiyet, ürün tipi, kategori ve stok filtreleri facet sayılarıyla tutarlıdır', () => {
    const facets = buildFacets(db.products)
    const groupTotal = facets.groups.reduce((sum, facet) => sum + facet.count, 0)
    expect(groupTotal).toBe(db.products.length)
    const canta = facets.kinds.find((facet) => facet.value === 'canta')
    expect(canta).toBeDefined()
    expect(filterProducts(db.products, parseProductQuery({ kind: 'canta' }))).toHaveLength(canta?.count ?? -1)
    expect(filterProducts(db.products, parseProductQuery({ inStock: 'true' }))).toHaveLength(facets.inStock)
    expect(() => parseProductQuery({ group: 'uzay' })).toThrow()
    const best = sortProducts(db.products, 'bestseller')
    expect(best[0]?.isBestSeller).toBe(true)
  })

  it('liste yanıtı ürün görselinin yolunu döndürür', () => {
    const response = listProducts(parseProductQuery({ limit: '3' }), ORIGIN)
    expect(response.data[0].images[0]).toMatch(/^(\/images\/|https:\/\/)/)
    expect(response.meta.limit).toBe(3)
  })

  it('göreli /media adreslerine köken eklenir, tam adresler değişmez', () => {
    expect(mediaPath('/media/scenes/x.svg', ORIGIN)).toBe(`${ORIGIN}/media/scenes/x.svg`)
    expect(mediaPath('https://images.unsplash.com/photo-1', ORIGIN)).toBe('https://images.unsplash.com/photo-1')
  })

  it('ürün kimliği ya da slug ile bulunur', () => {
    const product = db.products[0]
    expect(findProduct(product.slug)?.id).toBe(product.id)
    expect(findProduct(product.id)?.id).toBe(product.id)
    expect(findProduct('olmayan-urun')).toBeUndefined()
  })
})

describe('liste sayfaları (koleksiyonlar)', () => {
  it('yalnızca o sayfanın ürünlerini sayfadaki sırayla döndürür', () => {
    const collection = db.collections.find((item) => item.productIds.length > 5)
    expect(collection).toBeDefined()
    if (!collection) return
    const response = listProducts(parseProductQuery({ collection: collection.slug, limit: '5' }), ORIGIN)
    expect(response.meta.total).toBe(collection.productIds.length)
    expect(response.data.map((p) => p.id)).toEqual(collection.productIds.slice(0, 5))
  })

  it('bilinmeyen liste sayfasında 404 fırlatır', () => {
    expect(() => listProducts(parseProductQuery({ collection: 'olmayan-sayfa' }), ORIGIN)).toThrow(HttpError)
  })

  it('her liste sayfasındaki ürün katalogda vardır', () => {
    const ids = new Set(db.products.map((p) => p.id))
    expect(db.collections.every((c) => c.productIds.every((id) => ids.has(id)))).toBe(true)
  })
})
