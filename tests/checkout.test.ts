import { describe, expect, it } from 'vitest'
import { FREE_SHIPPING_LIMIT, formatCardNumber, formatExpiry, shippingFeeFor } from '../utils/checkout'

describe('kargo ücreti', () => {
  const standart = { id: 'standart', price: 89.9 }
  const hizli = { id: 'hizli', price: 149.9 }

  it('eşik altındaki standart kargo ücretlidir', () => {
    expect(shippingFeeFor(1000, standart)).toBe(89.9)
  })

  it('eşik ve üzerindeki standart kargo ücretsizdir', () => {
    expect(shippingFeeFor(FREE_SHIPPING_LIMIT, standart)).toBe(0)
  })

  it('hızlı kargo her zaman ücretlidir, boş sepette ücret yoktur', () => {
    expect(shippingFeeFor(5000, hizli)).toBe(149.9)
    expect(shippingFeeFor(0, hizli)).toBe(0)
  })
})

describe('kart alanı biçimlendirme', () => {
  it('kart numarasını dörtlü gruplar', () => {
    expect(formatCardNumber('4111111111111111')).toBe('4111 1111 1111 1111')
    expect(formatCardNumber('4111-1111 abc')).toBe('4111 1111')
  })

  it('son kullanma tarihine eğik çizgi ekler', () => {
    expect(formatExpiry('0829')).toBe('08/29')
    expect(formatExpiry('08')).toBe('08')
  })
})
