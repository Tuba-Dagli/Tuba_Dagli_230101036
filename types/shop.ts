// Fiziksel mağaza (mağaza bulucu) tipleri
export interface OpeningHours {
  day: string
  open: string
  close: string
}

export interface Shop {
  slug: string
  name: string
  type: 'store' | 'outlet'
  city: string
  district: string
  address: string
  phone: string
  email: string
  lat: number
  lng: number
  hours: OpeningHours[]
  services: string[]
}
