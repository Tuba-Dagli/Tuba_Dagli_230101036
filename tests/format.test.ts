import { describe, expect, it } from 'vitest'
import { discountPercent, formatPrice, slugify, titleCase, toAbsoluteUrl } from '../utils/format'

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

  it('ürün adını Türkçe kurallarla baş harfleri büyük yazar', () => {
    expect(titleCase('OLD SKOOL CHECK SIRT ÇANTASI (4-8 YAŞ)')).toBe('Old Skool Check Sırt Çantası (4-8 Yaş)')
    expect(titleCase('OLD SKOOL İPLİK')).toBe('Old Skool İplik')
  })
})
