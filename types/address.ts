import type { InvoiceInfo } from './order'

export interface Address {
  id: string
  uid: string
  title: string
  firstName: string
  lastName: string
  phone: string
  city: string
  district: string
  neighborhood: string
  line: string
  postalCode: string
  isDefault: boolean
  /** Adres formundaki TC Kimlik (maskeli) / Kurumsal Fatura bilgisi */
  invoice?: InvoiceInfo
}

export type AddressInput = Omit<Address, 'id' | 'uid'>
