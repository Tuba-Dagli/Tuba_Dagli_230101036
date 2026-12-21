<script setup lang="ts">
// Mağaza bulucu (SSR): orijinal sitedeki "Yakınındaki Mağazaları Bul" düzeni — solda arama ve mağaza kartları,
// sağda koyu harita. Mağazalar Express API'den (/api/shops) gelir.
import type { ApiResponse, Shop } from '~/types'

const api = useApi()
const { data, status, error, refresh } = await useAsyncData('shops', () => api<ApiResponse<Shop[]>>('/shops').then((r) => r.data), { lazy: true })
const errorText = computed(() => (error.value ? apiErrorMessage(error.value) : ''))

usePageSeo({ title: 'Yakınındaki Mağazaları Bul', description: 'Türkiye ve KKTC’deki Vans mağazaları: adres, çalışma saatleri ve harita.' })
</script>

<template>
  <div>
    <div v-if="status === 'pending'" class="state-center"><AppSpinner /></div>
    <div v-else-if="error" class="page-section"><ErrorState :message="errorText" @retry="refresh()" /></div>
    <div v-else-if="!data?.length" class="page-section"><EmptyState icon="store" title="Henüz mağaza bilgisi yok." /></div>
    <StoreFinder v-else :shops="data" />
  </div>
</template>
