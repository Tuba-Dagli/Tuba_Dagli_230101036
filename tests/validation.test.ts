import { describe, expect, it } from 'vitest'
import { isValidCardNumber, isValidExpiry, isValidTcKimlik, maskTcKimlik, rules } from '../utils/validation'

describe('doğrulama kuralları', () => {
  it('e-posta biçimini kontrol eder', () => {
    expect(rules.email()('ornek@site.com')).toBe(true)
    expect(rules.email()('ornek@site')).not.toBe(true)
  })

  it('parola en az 8 karakter, harf ve rakam ister', () => {
    expect(rules.password()('abc12345')).toBe(true)
    expect(rules.password()('abcdefgh')).not.toBe(true)
  })

  it('telefon numarasını doğrular', () => {
    expect(rules.phone()('0532 123 45 67')).toBe(true)
    expect(rules.phone()('123')).not.toBe(true)
  })

  it('Luhn algoritmasıyla kart numarası doğrular', () => {
    expect(isValidCardNumber('4111 1111 1111 1111')).toBe(true)
    expect(isValidCardNumber('4111 1111 1111 1112')).toBe(false)
  })

  it('geçmiş son kullanma tarihini reddeder', () => {
    const now = new Date(2026, 11, 18)
    expect(isValidExpiry('12/26', now)).toBe(true)
    expect(isValidExpiry('11/26', now)).toBe(false)
    expect(isValidExpiry('13/30', now)).toBe(false)
  })

  it('T.C. kimlik numarasını resmi algoritmayla doğrular', () => {
    expect(isValidTcKimlik('10000000146')).toBe(true)
    expect(isValidTcKimlik('10000000147')).toBe(false)
    expect(isValidTcKimlik('01234567890')).toBe(false)
    expect(isValidTcKimlik('1234')).toBe(false)
  })

  it('kimlik numarasını maskeler, vergi numarası 10 hane ister', () => {
    expect(maskTcKimlik('10000000146')).toBe('100******46')
    expect(rules.taxNumber()('1234567890')).toBe(true)
    expect(rules.taxNumber()('123')).not.toBe(true)
  })

  it('doğum tarihini gerçek bir gün ve en az 13 yaş olarak doğrular', () => {
    const today = new Date(2026, 11, 22)
    expect(rules.birthDate(undefined, today)('2004-02-11')).toBe(true)
    expect(rules.birthDate(undefined, today)('2013-12-22')).toBe(true)
    expect(rules.birthDate(undefined, today)('2013-12-23')).not.toBe(true)
    expect(rules.birthDate(undefined, today)('2001-02-31')).not.toBe(true)
    expect(rules.birthDate(undefined, today)('')).not.toBe(true)
  })
})
