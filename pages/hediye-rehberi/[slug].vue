<script setup lang="ts">
// Hediye önerisi (SSR): Hediye Rehberi › kart › "Hediye önerileri" (ör. /hediye-rehberi/asi-kuzen).
// Fotoğraftaki ürün noktaları ve alttaki şerit orijinal sitedeki ürünlerle aynıdır.
import type { ApiResponse, GiftLook } from '~/types'

const route = useRoute()
const api = useApi()
const slug = String(route.params.slug)

const { data: look, error, refresh } = await useAsyncData(`gift:${slug}`, () =>
  api<ApiResponse<GiftLook>>(`/content/gift-guide/${slug}`).then((response) => response.data)
)
throwIfNotFound(error.value, 'Hediye önerisi')
const errorText = computed(() => (error.value ? apiErrorMessage(error.value) : ''))

usePageSeo(() => ({
  title: look.value ? `Hediye önerileri: ${look.value.title}` : 'Hediye önerileri',
  description: look.value?.text.slice(0, 155) ?? 'Hediye önerileri',
  image: look.value?.image
}))
</script>

<template>
  <div>
    <div v-if="error" class="page-section"><ErrorState :message="errorText" @retry="refresh()" /></div>
    <GiftLookView v-else-if="look" :key="look.slug" :look="look" />
    <div v-else class="state-center" aria-busy="true"><AppSpinner :size="36" /></div>
  </div>
</template>
