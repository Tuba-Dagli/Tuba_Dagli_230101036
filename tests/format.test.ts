import { describe, expect, it } from 'vitest'
import { addressRegion, discountPercent, formatPhone, formatPrice, slugify, titleCase, toAbsoluteUrl } from '../utils/format'

describe('biçimlendirme yardımcıları', () => {
  it('fiyatı Türkçe biçimde yazar', () => {
    expect(formatPrice(5699)).toBe('5.699,00 TL')
  })

  it('indirim yüzdesini hesaplar', () => {
    expect(discountPercent(5999, 4199)).toBe(30)
    expect(discountPercent(null, 4199)).toBe(0)
  })

  it('Türkçe karakterleri slug için dönüştürür', () => {
    expect(slugify('Şişme Mont Çocuk')).toBe('sisme-mont-cocuk')
  })

  it('göreli adresi mutlak yapar, mutlak adrese dokunmaz', () => {
    expect(toAbsoluteUrl('/media/a.svg', 'http://localhost:3000/')).toBe('http://localhost:3000/media/a.svg')
    expect(toAbsoluteUrl('https://x.dev/a.svg', 'http://localhost:3000')).toBe('https://x.dev/a.svg')
  })

  it('ürün adını Türkçe ve İngilizce kelimelere göre baş harfleri büyük yazar', () => {
    expect(titleCase('OLD SKOOL CHECK SIRT ÇANTASI (4-8 YAŞ)')).toBe('Old Skool Check Sırt Çantası (4-8 Yaş)')
    expect(titleCase('OLD SKOOL İPLİK')).toBe('Old Skool İplik')
    expect(titleCase('ÇOCUK SKATE KIDS ROWAN AYAKKABI (4-8 YAŞ)')).toBe('Çocuk Skate Kids Rowan Ayakkabı (4-8 Yaş)')
    expect(titleCase('SK8-HI REISSUE II KADIN HIRKA')).toBe('Sk8-Hi Reissue II Kadın Hırka')
  })

  it('telefonu orijinal sitedeki 000-000-00-00 maskesine çevirir', () => {
    expect(formatPhone('05321234567')).toBe('532-123-45-67')
    expect(formatPhone('532 12')).toBe('532-12')
  })

  it('adres bölgesinde boş mahalle ve ilçeyi atlar', () => {
    expect(addressRegion({ neighborhood: 'Moda', district: 'Kadıköy', city: 'İstanbul' })).toBe('Moda, Kadıköy / İstanbul')
    expect(addressRegion({ neighborhood: '', district: '', city: 'Bursa' })).toBe('Bursa')
  })
})
