// Ödeme akışı hesapları (saf fonksiyonlar; Vitest ile test edilir)
import type { ShippingOption } from '~/types'

/** Bu tutar ve üzerindeki siparişlerde standart kargo ücretsizdir */
export const FREE_SHIPPING_LIMIT = 1500
export const STANDARD_SHIPPING_FEE = 89.9

/** Standart kargo 1.500 TL ve üzerinde ücretsizdir; hızlı kargo her zaman ücretlidir, mağazadan teslim ücretsizdir. */
export function shippingFeeFor(subtotal: number, option: Pick<ShippingOption, 'id' | 'price'> | null | undefined): number {
  if (subtotal <= 0) return 0
  if (!option) return subtotal >= FREE_SHIPPING_LIMIT ? 0 : STANDARD_SHIPPING_FEE
  if (option.id === 'standart' && subtotal >= FREE_SHIPPING_LIMIT) return 0
  return option.price
}

/** "4111111111111111" → "4111 1111 1111 1111" */
export function formatCardNumber(input: string): string {
  return input
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, '$1 ')
}

/** "0829" → "08/29" */
export function formatExpiry(input: string): string {
  const digits = input.replace(/\D/g, '').slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}
