<script setup lang="ts">
// Aksiyon sporu sayfası (SSR): Kaykay, BMX, Snow, Sörf.
// Orijinal sitedeki gibi bölüm bölüm kurulur (kahraman, kart şeridi, video, sporcular, ürün şeritleri, e-bülten …);
// bölümler ve sıraları server-api/data/content-pages.json dosyasından gelir.
import type { ApiResponse, ContentPage } from '~/types'

const route = useRoute()
const api = useApi()
const slug = String(route.params.slug)

const { data: page, error, refresh } = await useAsyncData(`sport:${slug}`, () =>
  api<ApiResponse<ContentPage>>(`/content/sports/${slug}`).then((response) => response.data)
)
throwIfNotFound(error.value, 'Spor sayfası')
const errorText = computed(() => (error.value ? apiErrorMessage(error.value) : ''))
const heroImage = computed(() => {
  const hero = page.value?.sections.find((section) => section.type === 'hero')
  return hero?.type === 'hero' ? (hero.image ?? hero.poster ?? undefined) : undefined
})

usePageSeo(() => ({
  title: page.value?.seoTitle ?? 'Aksiyon Sporları',
  description: page.value ? `Vans ${page.value.title}: ürünler, sporcular ve koleksiyonlar.` : 'Aksiyon sporları',
  image: heroImage.value
}))
</script>

<template>
  <div class="sport">
    <div v-if="error" class="page-section"><ErrorState :message="errorText" @retry="refresh()" /></div>
    <template v-else-if="page">
      <ContentSections :sections="page.sections" />
    </template>
    <div v-else class="state-center" aria-busy="true"><AppSpinner :size="36" /></div>
  </div>
</template>
