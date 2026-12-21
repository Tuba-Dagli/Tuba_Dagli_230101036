// Ürün detayı + renk varyantları + benzer ürünler
import type { ApiResponse, Product } from '~/types'

export async function useProduct(id: string) {
  const api = useApi()
  const { data, error, status, refresh } = await useAsyncData(`product:${id}`, async () => {
    const [product, variants, similar] = await Promise.all([
      api<ApiResponse<Product>>(`/products/${id}`),
      api<ApiResponse<Product[]>>(`/products/${id}/variants`),
      api<ApiResponse<Product[]>>(`/products/${id}/similar`, { limit: 8 })
    ])
    return { product: product.data, variants: variants.data, similar: similar.data }
  })

  return {
    product: computed(() => data.value?.product ?? null),
    variants: computed(() => data.value?.variants ?? []),
    similar: computed(() => data.value?.similar ?? []),
    pending: computed(() => status.value === 'pending'),
    error,
    refresh
  }
}
