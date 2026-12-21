import { describe, expect, it } from 'vitest'
import { hasActiveFilters, mergeProductQuery, productQueryToApi, productQueryToQuery, queryToProductQuery } from '../utils/productQuery'

describe('URL sorgusu ↔ ürün sorgusu', () => {
  it('Türkçe parametreleri çözer, geçersiz değerleri atar', () => {
    const query = queryToProductQuery({ cinsiyet: 'kadin', renk: 'siyah,beyaz', sirala: 'bilinmeyen', sayfa: '2', indirim: '1' })
    expect(query.gender).toBe('kadin')
    expect(query.color).toEqual(['siyah', 'beyaz'])
    expect(query.sort).toBeUndefined()
    expect(query.page).toBe(2)
    expect(query.onSale).toBe(true)
  })

  it('varsayılan sıralamayı ve 1. sayfayı adres çubuğuna yazmaz', () => {
    expect(productQueryToQuery({ sort: 'recommended', page: 1, size: ['42'] })).toEqual({ beden: '42' })
  })

  it('API için dizileri virgülle birleştirir', () => {
    expect(productQueryToApi({ type: ['sneaker', 'bot'], q: '', page: 3 })).toEqual({ type: 'sneaker,bot', page: 3 })
  })

  it('URL filtresi sabit sayfa filtresinin üzerine yazar, tanımsız alanlar yazmaz', () => {
    expect(mergeProductQuery({ category: 'kadin', gender: 'kadin' }, { gender: undefined, onSale: true })).toEqual({
      category: 'kadin',
      gender: 'kadin',
      onSale: true
    })
  })

  it('aktif filtreyi algılar', () => {
    expect(hasActiveFilters({ q: 'old skool' })).toBe(false)
    expect(hasActiveFilters({ size: ['40'] })).toBe(true)
  })
})

describe('filtre paneli parametreleri', () => {
  it('cinsiyet, ürün tipi, kategori ve stok filtrelerini çözer, geçersiz değerleri atar', () => {
    const query = queryToProductQuery({ cins: 'kadin,bilinmeyen', grup: 'ayakkabi,uzay', kategori: 'canta', stok: '1', sirala: 'bestseller' })
    expect(query.genders).toEqual(['kadin'])
    expect(query.group).toEqual(['ayakkabi'])
    expect(query.kind).toEqual(['canta'])
    expect(query.inStock).toBe(true)
    expect(query.sort).toBe('bestseller')
    expect(productQueryToQuery(query)).toEqual({ cins: 'kadin', grup: 'ayakkabi', kategori: 'canta', stok: '1', sirala: 'bestseller' })
  })
})
