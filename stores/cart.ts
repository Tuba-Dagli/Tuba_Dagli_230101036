// Sepet durumu: satırlar, adetler ve tutar hesapları
import type { CartItem, CartTotals } from '~/types'

import { FREE_SHIPPING_LIMIT, STANDARD_SHIPPING_FEE } from '~/utils/checkout'

export const useCartStore = defineStore('cart', () => {
  const items = ref<CartItem[]>([])
  const hydrated = ref(false)

  const count = computed(() => items.value.reduce((sum, item) => sum + item.quantity, 0))
  const isEmpty = computed(() => items.value.length === 0)
  const totals = computed<CartTotals>(() => {
    const subtotal = items.value.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const discount = items.value.reduce(
      (sum, item) => sum + (item.oldPrice ? (item.oldPrice - item.price) * item.quantity : 0),
      0
    )
    const shippingFee = subtotal === 0 || subtotal >= FREE_SHIPPING_LIMIT ? 0 : STANDARD_SHIPPING_FEE
    return {
      itemCount: count.value,
      subtotal: round(subtotal),
      discount: round(discount),
      shippingFee,
      total: round(subtotal + shippingFee)
    }
  })
  const remainingForFreeShipping = computed(() => Math.max(0, FREE_SHIPPING_LIMIT - totals.value.subtotal))

  function round(value: number): number {
    return Math.round(value * 100) / 100
  }

  /** Aynı ürün + beden zaten varsa adedi artırır (stok sınırını aşmadan) */
  function add(input: Omit<CartItem, 'key' | 'quantity'>, quantity = 1): CartItem {
    const key = `${input.productId}__${input.size}`
    const existing = items.value.find((item) => item.key === key)
    if (existing) {
      existing.quantity = Math.min(existing.maxQuantity, existing.quantity + quantity)
      return existing
    }
    const created: CartItem = { ...input, key, quantity: Math.min(quantity, input.maxQuantity) }
    items.value.push(created)
    return created
  }

  function updateQuantity(key: string, quantity: number): void {
    const item = items.value.find((entry) => entry.key === key)
    if (!item) return
    if (quantity <= 0) remove(key)
    else item.quantity = Math.min(item.maxQuantity, quantity)
  }

  function remove(key: string): void {
    items.value = items.value.filter((item) => item.key !== key)
  }

  function clear(): void {
    items.value = []
  }

  /** Tarayıcı ve hesap sepetlerini birleştirir (sıra bağımsız) */
  function merge(incoming: CartItem[]): void {
    for (const item of incoming) {
      const existing = items.value.find((entry) => entry.key === item.key)
      if (existing) existing.quantity = Math.max(existing.quantity, item.quantity)
      else items.value.push({ ...item })
    }
  }

  function markHydrated(): void {
    hydrated.value = true
  }

  return { items, hydrated, count, isEmpty, totals, remainingForFreeShipping, add, updateQuantity, remove, clear, merge, markHydrated }
})
