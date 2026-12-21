export interface CartItem {
  /** ürün + beden birleşimi; aynı ürünün farklı bedenleri ayrı satırdır */
  key: string
  productId: string
  slug: string
  name: string
  image: string
  colorName: string
  size: string
  price: number
  oldPrice: number | null
  quantity: number
  maxQuantity: number
}

export interface CartTotals {
  itemCount: number
  subtotal: number
  discount: number
  shippingFee: number
  total: number
}
