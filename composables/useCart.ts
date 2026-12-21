// Sepete ekleme ve mini sepeti açma
import type { Product } from '~/types'

export function useCart() {
  const cart = useCartStore()
  const ui = useUiStore()
  const toast = useToast()

  function addToCart(product: Product, size: string, quantity = 1): boolean {
    const stock = product.sizes.find((item) => item.label === size)?.stock ?? 0
    if (stock <= 0) {
      toast.error('Seçtiğin beden stokta yok.')
      return false
    }
    cart.add(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.images[0] ?? '',
        colorName: product.color.name,
        size,
        price: product.price,
        oldPrice: product.oldPrice,
        maxQuantity: Math.min(stock, 10)
      },
      quantity
    )
    ui.openDrawer('cart')
    return true
  }

  return {
    items: computed(() => cart.items),
    totals: computed(() => cart.totals),
    count: computed(() => cart.count),
    isEmpty: computed(() => cart.isEmpty),
    remainingForFreeShipping: computed(() => cart.remainingForFreeShipping),
    addToCart,
    updateQuantity: cart.updateQuantity,
    remove: cart.remove
  }
}
