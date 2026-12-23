<script setup lang="ts">
// Ana sayfa (SSR): hedef sitedeki gibi sade yapı — tam ekran kampanya slaytı ve Kadın / Erkek / Çocuk kutuları
import type { ApiResponse, Banner, Category, TileItem } from '~/types'

const api = useApi()

const { data, status, error, refresh } = await useAsyncData('home', async () => {
  const [hero, categories] = await Promise.all([
    api<ApiResponse<Banner[]>>('/banners', { placement: 'home-hero' }),
    api<ApiResponse<Category[]>>('/categories', { parent: 'root' })
  ])
  const tiles: TileItem[] = categories.data.map((category) => ({ label: category.name, to: `/koleksiyon/${category.slug}`, image: category.image }))
  return { hero: hero.data, tiles }
})

const errorText = computed(() => (error.value ? apiErrorMessage(error.value) : ''))

usePageSeo({
  title: 'Ayakkabı, Giyim ve Aksesuar',
  description: 'Klasik modeller, kaykay ayakkabıları, giyim ve aksesuarlar. Eğitim amaçlı VANS klon mağazası — örnek ürünler ve kampanyalar.'
})
</script>

<template>
  <div class="home">
    <div v-if="status === 'pending' && !data" class="state-center"><AppSpinner :size="36" /></div>
    <div v-else-if="error || !data" class="home__error">
      <ErrorState :message="errorText || 'Ana sayfa içeriği yüklenemedi.'" @retry="refresh()" />
    </div>
    <template v-else>
      <HeroCarousel :slides="data.hero" />
      <CategoryTiles :items="data.tiles" title="Kategoriler" priority />
    </template>
  </div>
</template>

<style scoped>
.home__error {
  padding: calc(var(--header-h) + 40px) var(--page-pad) 40px;
}
</style>
