<script setup lang="ts">
// Arama sonuçları (SSR): /api/search uç noktası, filtre + sıralama + sayfalama
const route = useRoute()
const router = useRouter()

const q = computed(() => (typeof route.query.q === 'string' ? route.query.q.trim() : ''))
const tag = computed(() => (typeof route.query.etiket === 'string' ? route.query.etiket : ''))
const input = ref(q.value)
watch(q, (value) => {
  input.value = value
})

const title = computed(() => {
  if (q.value) return `"${q.value}" için sonuçlar`
  if (tag.value) return `#${tag.value} ürünleri`
  return 'Tüm ürünler'
})

function submit(text: string): void {
  void router.push({ path: '/arama', query: text ? { q: text } : {} })
}

usePageSeo(() => ({
  title: q.value ? `${q.value} araması` : 'Ürün ara',
  description: 'Ürün, kategori ve seri araması. Sonuçları filtreleyip sıralayabilirsin.'
}))
useSeoMeta({ robots: 'noindex, follow' })
</script>

<template>
  <div class="search-page">
    <div class="search-page__bar">
      <SearchBar v-model="input" input-id="search-page-input" @submit="submit" @clear="submit('')" />
    </div>
    <ProductListing fetch-key="search" :title="title" endpoint="/search" />
  </div>
</template>

<style scoped>
.search-page__bar {
  max-width: 640px;
  padding: 24px var(--page-pad) 0;
}
</style>
