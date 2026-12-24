<script setup lang="ts">
// Kategori listeleme (SSR): hedef sitedeki gibi breadcrumb, başlık, "Filtrele" + ürün sayısı ve 3 sütunlu ızgara.
// Alt kategorilere ana menüden gidilir.
import type { ApiResponse, BreadcrumbItem, CategoryDetail } from '~/types'

const route = useRoute()
const api = useApi()
const slug = String(route.params.slug)

const { data: category, error, refresh } = await useAsyncData(`category-detail:${slug}`, () =>
  api<ApiResponse<CategoryDetail>>(`/categories/${slug}`).then((response) => response.data)
)
throwIfNotFound(error.value, 'Kategori')

const errorText = computed(() => (error.value ? apiErrorMessage(error.value) : ''))
const breadcrumb = computed<BreadcrumbItem[]>(() => [
  { label: 'Ana Sayfa', to: '/' },
  ...(category.value?.breadcrumb ?? []).map((item) => ({ label: item.name, to: `/kategori/${item.slug}` }))
])

usePageSeo(() => ({
  title: category.value?.name ?? 'Kategori',
  description: category.value?.description ?? 'Kategori ürünleri',
  image: category.value?.image
}))
</script>

<template>
  <div class="category">
    <div v-if="error" class="page-section">
      <ErrorState :message="errorText" @retry="refresh()" />
    </div>
    <template v-else-if="category">
      <div class="category__top">
        <Breadcrumb :items="breadcrumb" />
      </div>
      <ProductListing :fetch-key="`category:${slug}`" :title="category.name" :base-query="{ category: slug }" />
    </template>
    <div v-else class="state-center" aria-busy="true"><AppSpinner :size="36" /></div>
  </div>
</template>

<style scoped>
.category__top {
  padding: 32px var(--page-pad) 0;
}
</style>
