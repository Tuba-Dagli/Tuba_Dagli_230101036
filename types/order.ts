import type { Address } from './address'
import type { CartItem } from './cart'

export type OrderStatus = 'alindi' | 'hazirlaniyor' | 'kargoda' | 'teslim-edildi' | 'iptal'

export interface ShippingOption {
  id: string
  name: string
  description: string
  price: number
  eta: string
}

export interface PaymentSummary {
  method: 'card'
  cardHolder: string
  cardLast4: string
  installments: number
}

export interface Order {
  id: string
  uid: string
  email: string
  items: CartItem[]
  shippingAddress: Omit<Address, 'uid'>
  billingAddress: Omit<Address, 'uid'>
  shipping: ShippingOption
  payment: PaymentSummary
  subtotal: number
  discount: number
  shippingFee: number
  total: number
  status: OrderStatus
  createdAt: string
  /** Üye olmadan verilen sipariş (Firestore "guestOrders" koleksiyonu) */
  guest?: boolean
}
