<script setup lang="ts">
// Yılbaşı Hediye Rehberi (SSR): ana sayfadaki "Yılbaşı Hediye Rehberi" slaytının "Alışverişe Başla" bağlantısı.
// İçerik veri dosyalarından aktarılır (server-api/data/gift-guide.json); düzen GiftGuideView organizmasındadır.
import type { ApiResponse, GiftGuide } from '~/types'

const api = useApi()
const { data: guide, error, refresh } = await useAsyncData('gift-guide', () =>
  api<ApiResponse<GiftGuide>>('/content/gift-guide').then((response) => response.data)
)
const errorText = computed(() => (error.value ? apiErrorMessage(error.value) : ''))

usePageSeo(() => ({
  title: 'Yılbaşı Hediye Rehberi',
  description: 'Asi kuzenden nereden çıktığı belirsiz misafire: ailedeki herkes için Vans hediye önerileri.',
  image: guide.value?.meet.image
}))
</script>

<template>
  <div>
    <div v-if="error" class="page-section"><ErrorState :message="errorText" @retry="refresh()" /></div>
    <GiftGuideView v-else-if="guide" :guide="guide" />
    <div v-else class="state-center" aria-busy="true"><AppSpinner :size="36" /></div>
  </div>
</template>
