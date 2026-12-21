<script setup lang="ts">
// Seri sayfası (SSR): seri tanıtımı + serideki ürünler
import type { ApiResponse, Brand } from '~/types'

const route = useRoute()
const api = useApi()
const slug = String(route.params.slug)

const { data: brand, error, refresh } = await useAsyncData(`brand:${slug}`, () => api<ApiResponse<Brand>>(`/brands/${slug}`).then((r) => r.data))
throwIfNotFound(error.value, 'Seri')
const errorText = computed(() => (error.value ? apiErrorMessage(error.value) : ''))

usePageSeo(() => ({
  title: brand.value ? `${brand.value.name} Serisi` : 'Seri',
  description: brand.value?.description ?? 'Seri ürünleri',
  image: brand.value?.heroImage
}))
</script>

<template>
  <div class="brand">
    <div v-if="error" class="page-section"><ErrorState :message="errorText" @retry="refresh()" /></div>
    <template v-else-if="brand">
      <header class="brand__hero" :style="{ '--accent': brand.accent }">
        <img :src="brand.heroImage" :alt="brand.name" class="brand__image" />
        <div class="brand__text">
          <Breadcrumb :items="[{ label: 'Ana Sayfa', to: '/' }, { label: 'Seriler', to: '/marka' }, { label: brand.name }]" />
          <p class="brand__tagline">{{ brand.tagline }}</p>
          <p class="brand__description">{{ brand.description }}</p>
        </div>
      </header>
      <ProductListing :fetch-key="`brand:${slug}`" :title="`${brand.name} Serisi`" :base-query="{ brand: slug }" />
    </template>
  </div>
</template>

<style scoped>
.brand__hero {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1fr);
  background: var(--c-surface);
}

.brand__image {
  width: 100%;
  height: 100%;
  max-height: 420px;
  object-fit: cover;
}

.brand__text {
  align-self: center;
  padding: 32px var(--page-pad);
  border-left: 6px solid var(--accent);
}

.brand__tagline {
  margin: 16px 0 8px;
  font-family: var(--font-display);
  font-size: clamp(28px, 3vw, 44px);
  font-weight: 600;
  line-height: 1;
  text-transform: uppercase;
}

.brand__description {
  color: var(--c-muted-2);
  font-size: 15px;
  line-height: 23px;
}

@media (max-width: 767px) {
  .brand__hero {
    grid-template-columns: minmax(0, 1fr);
  }

  .brand__text {
    border-top: 6px solid var(--accent);
    border-left: 0;
  }
}
</style>
