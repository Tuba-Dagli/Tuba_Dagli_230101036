<script setup lang="ts">
// Aksiyon sporu sayfası (SSR): Kaykay, BMX, Snow, Sörf ve bunların alt sayfaları.
// Orijinal sitedeki gibi bölüm bölüm kurulur (kahraman, kart şeridi, video, sporcular, ürün şeritleri, e-bülten …);
// bölümler ve sıraları server-api/data/content-pages.json dosyasından gelir.
// Henüz bölümü olmayan alt sayfalar (ör. Skate Klasikleri) orijinal sitedeki gibi sayfa yolu ve başlıkla açılır.
import type { ApiResponse, ContentPage } from '~/types'

const route = useRoute()
const api = useApi()
const slug = String(route.params.slug)

const { data: page, error, refresh } = await useAsyncData(`sport:${slug}`, () =>
  api<ApiResponse<ContentPage>>(`/content/sports/${slug}`).then((response) => response.data)
)
throwIfNotFound(error.value, 'Spor sayfası')
const errorText = computed(() => (error.value ? apiErrorMessage(error.value) : ''))
const crumbs = computed(() =>
  (page.value?.breadcrumb ?? []).map((crumb, index, all) => ({
    label: crumb.label,
    to: index < all.length - 1 ? (crumb.to ?? undefined) : undefined
  }))
)
const heroImage = computed(() => {
  const hero = page.value?.sections.find((section) => section.type === 'hero')
  return hero?.type === 'hero' ? (hero.image ?? hero.poster ?? undefined) : undefined
})

usePageSeo(() => ({
  title: page.value?.title ?? 'Aksiyon Sporları',
  description: page.value ? `Vans ${page.value.title}: ürünler, sporcular ve koleksiyonlar.` : 'Aksiyon sporları',
  image: heroImage.value
}))
</script>

<template>
  <div class="sport">
    <div v-if="error" class="page-section"><ErrorState :message="errorText" @retry="refresh()" /></div>
    <template v-else-if="page">
      <ContentSections v-if="page.sections.length" :sections="page.sections" />
      <header v-else class="sport__header">
        <Breadcrumb :items="crumbs" />
        <h1 class="sport__title">{{ page.title }}</h1>
        <EmptyState icon="package" title="Bu sayfanın içeriği yakında eklenecek." />
      </header>
    </template>
    <div v-else class="state-center" aria-busy="true"><AppSpinner :size="36" /></div>
  </div>
</template>

<style scoped>
.sport__header {
  min-height: 40vh;
  padding: 40px 22.4px 51.2px;
  color: var(--c-ink);
}

.sport__title {
  margin: 11.2px 0 24px;
  font-size: clamp(20.5px, 2vw, 24.3px);
  font-weight: 400;
}
</style>
