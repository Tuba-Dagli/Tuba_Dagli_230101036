<script setup lang="ts">
// Liste sayfası (SSR): veri dosyalarından aktarılan menü sayfaları (Kışa Hazır, Kadın › Kaykay, Outlet …).
// Hedef sitedeki gibi breadcrumb, başlık, "Filtrele" + ürün sayısı ve 3 sütunlu ızgara; ürünler sayfadaki sırayla gelir.
import type { ApiResponse, CollectionSummary } from '~/types'

const route = useRoute()
const api = useApi()
const slug = String(route.params.slug)

const { data: collection, error, refresh } = await useAsyncData(`collection:${slug}`, () =>
  api<ApiResponse<CollectionSummary>>(`/collections/${slug}`).then((r) => r.data)
)
throwIfNotFound(error.value, 'Liste sayfası')
const errorText = computed(() => (error.value ? apiErrorMessage(error.value) : ''))
const crumbs = computed(() =>
  (collection.value?.breadcrumb ?? []).map((crumb, index, all) => ({
    label: crumb.label,
    to: index < all.length - 1 ? (crumb.to ?? undefined) : undefined
  }))
)

// Orijinalde Çok Satanlar sayfasında panel "Çok Satanlar" seçili açılır
const defaultSort = slug === 'cok-satanlar' ? 'bestseller' : 'recommended'

usePageSeo(() => ({
  title: collection.value?.seoTitle ?? 'Ürünler',
  description: collection.value ? `${collection.value.title}: ${collection.value.productCount} ürün.` : 'Ürün listesi'
}))
</script>

<template>
  <div class="collection">
    <div v-if="error" class="page-section"><ErrorState :message="errorText" @retry="refresh()" /></div>
    <template v-else-if="collection">
      <div class="collection__crumbs"><Breadcrumb :items="crumbs" /></div>
      <ProductListing :fetch-key="`collection:${slug}`" :title="collection.title" :base-query="{ collection: slug }" :default-sort="defaultSort" />
    </template>
    <div v-else class="state-center" aria-busy="true"><AppSpinner :size="36" /></div>
  </div>
</template>

<style scoped>
.collection__crumbs {
  padding: 32px var(--page-pad) 0;
}
</style>
