import type { AddressInput } from './address'

export type CheckoutStep = 'adres' | 'kargo' | 'kart'

export interface CheckoutState {
  email: string
  shippingAddress: AddressInput | null
  billingSameAsShipping: boolean
  billingAddress: AddressInput | null
  shippingOptionId: string
  lastOrderId: string | null
}

export interface CardInput {
  holder: string
  number: string
  expiry: string
  cvc: string
  installments: number
}
