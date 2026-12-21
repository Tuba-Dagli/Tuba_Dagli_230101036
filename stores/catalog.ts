// Katalog önbelleği: kategoriler, seriler, kargo seçenekleri ve son bakılan ürünler
import type { ApiResponse, Brand, Category, ShippingOption } from '~/types'

export const useCatalogStore = defineStore('catalog', () => {
  const api = useApi()
  const categories = ref<Category[]>([])
  const brands = ref<Brand[]>([])
  const shippingOptions = ref<ShippingOption[]>([])
  const recentlyViewed = ref<string[]>([])

  const rootCategories = computed(() => categories.value.filter((category) => category.parentSlug === null))
  const categoryBySlug = (slug: string): Category | undefined => categories.value.find((category) => category.slug === slug)
  const brandBySlug = (slug: string): Brand | undefined => brands.value.find((brand) => brand.slug === slug)

  async function loadCategories(): Promise<Category[]> {
    if (!categories.value.length) categories.value = (await api<ApiResponse<Category[]>>('/categories')).data
    return categories.value
  }

  async function loadBrands(): Promise<Brand[]> {
    if (!brands.value.length) brands.value = (await api<ApiResponse<Brand[]>>('/brands')).data
    return brands.value
  }

  async function loadShippingOptions(): Promise<ShippingOption[]> {
    if (!shippingOptions.value.length) shippingOptions.value = (await api<ApiResponse<ShippingOption[]>>('/shipping-options')).data
    return shippingOptions.value
  }

  function markViewed(productId: string): void {
    recentlyViewed.value = [productId, ...recentlyViewed.value.filter((id) => id !== productId)].slice(0, 12)
    writeStorage('vk-recent', recentlyViewed.value)
  }

  /** Tarayıcıdaki listeyle birleştirir (sayfa, eklentiden önce markViewed çağırmış olabilir) */
  function hydrateRecent(): void {
    const stored = readStorage<string[]>('vk-recent', [])
    recentlyViewed.value = [...new Set([...recentlyViewed.value, ...stored])].slice(0, 12)
    writeStorage('vk-recent', recentlyViewed.value)
  }

  return {
    categories,
    brands,
    shippingOptions,
    recentlyViewed,
    rootCategories,
    categoryBySlug,
    brandBySlug,
    loadCategories,
    loadBrands,
    loadShippingOptions,
    markViewed,
    hydrateRecent
  }
})
