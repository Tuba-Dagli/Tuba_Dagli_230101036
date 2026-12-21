// Ürün listesi (filtre + sıralama + sayfalama). Sorgu değiştikçe yeniden çeker; SSR'da sunucuda çalışır.
import type { MaybeRefOrGetter } from 'vue'
import type { ProductListResponse, ProductQuery } from '~/types'

export function useProducts(key: string, query: MaybeRefOrGetter<ProductQuery>, endpoint: '/products' | '/search' = '/products') {
  const api = useApi()
  const serialized = computed(() => productQueryToApi(toValue(query)))

  // Anahtar sayfa başına sabittir (ör. "category:kadin"); filtre/sıralama/sayfa değişince aynı anahtarla yeniden çekilir.
  const { data, status, error, refresh } = useAsyncData<ProductListResponse>(
    key,
    () => api<ProductListResponse>(endpoint, serialized.value),
    { watch: [serialized] }
  )

  return {
    data,
    products: computed(() => data.value?.data ?? []),
    meta: computed(() => data.value?.meta ?? { page: 1, limit: 24, total: 0, totalPages: 1 }),
    facets: computed(() => data.value?.facets ?? null),
    pending: computed(() => status.value === 'pending'),
    error,
    refresh
  }
}
