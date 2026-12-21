import type { Order } from './order'
import type { AddressInput } from './address'

export type CheckoutStep = 'adres' | 'kargo' | 'kart'

export interface CheckoutState {
  email: string
  shippingAddress: AddressInput | null
  billingSameAsShipping: boolean
  billingAddress: AddressInput | null
  shippingOptionId: string
  lastOrderId: string | null
  /** Üye olmadan (misafir olarak) ödeme yapılıyor mu */
  guest: boolean
  /** Misafir siparişinin özeti: onay sayfası bunu gösterir (misafir siparişi Firestore'dan geri okunamaz) */
  guestOrder: Order | null
}

export interface CardInput {
  holder: string
  number: string
  expiry: string
  cvc: string
  installments: number
}
