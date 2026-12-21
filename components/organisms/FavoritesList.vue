<script setup lang="ts">
// Organism: favori ürünler — kimlikler store'da, ürün bilgileri Express API'den (?ids=) çekilir
import type { Product, ProductListResponse } from '~/types'

const favorites = useFavoritesStore()
const cart = useCartStore()
const api = useApi()

const products = ref<Product[]>([])
const loading = ref(true)
const errorMessage = ref('')

async function load(ids: string[]): Promise<void> {
  if (!ids.length) {
    products.value = []
    loading.value = false
    return
  }
  // Zaten yüklü ürünler çıkarıldıysa yeniden istek atmaya gerek yok
  const known = products.value.filter((product) => ids.includes(product.id))
  if (known.length === ids.length) {
    products.value = ids.map((id) => known.find((product) => product.id === id)).filter((item): item is Product => Boolean(item))
    return
  }
  loading.value = !products.value.length
  errorMessage.value = ''
  try {
    const response = await api<ProductListResponse>('/products', { ids: ids.join(','), limit: 60 })
    products.value = ids.map((id) => response.data.find((product) => product.id === id)).filter((item): item is Product => Boolean(item))
  } catch (error) {
    errorMessage.value = apiErrorMessage(error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  // Favoriler tarayıcıdan yüklenene kadar bekle (ilk açılışta liste boş görünmesin)
  watch(
    () => [cart.hydrated, favorites.ids] as const,
    ([hydrated, ids]) => {
      if (hydrated) void load([...ids])
    },
    { immediate: true }
  )
})
</script>

<template>
  <div class="favorites">
    <ProductGrid v-if="loading" :products="[]" loading :skeletons="4" :columns="4" />
    <ErrorState v-else-if="errorMessage" :message="errorMessage" @retry="load([...favorites.ids])" />
    <EmptyState v-else-if="!products.length" icon="heart" title="Favori listen boş." text="Beğendiğin ürünlerdeki kalp simgesine dokunarak buraya ekleyebilirsin.">
      <AppButton to="/koleksiyon/cok-satanlar">Çok satanlara göz at</AppButton>
    </EmptyState>
    <template v-else>
      <p class="favorites__count">{{ products.length }} ürün</p>
      <ProductGrid :products="products" :columns="4" />
    </template>
  </div>
</template>

<style scoped>
.favorites__count {
  margin-bottom: 16px;
  color: var(--c-muted-2);
  font-size: 14px;
}
</style>
