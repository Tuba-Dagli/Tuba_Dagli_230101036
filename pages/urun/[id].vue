<script setup lang="ts">
// Ürün detayı (SSR): galeri, renk varyantları, beden seçimi, açıklama, yorumlar, benzer ürünler
import type { BreadcrumbItem } from '~/types'

const route = useRoute()
const id = String(route.params.id)
const catalog = useCatalogStore()
const siteUrl = useRuntimeConfig().public.siteUrl

const { product, variants, similar, pending, error, refresh } = await useProduct(id)
throwIfNotFound(error.value, 'Ürün')

const errorText = computed(() => (error.value ? apiErrorMessage(error.value) : ''))
// Orijinaldeki gibi: Tüm Ürünler > Ayakkabılar
const GROUP_CRUMBS: Record<string, BreadcrumbItem> = {
  ayakkabi: { label: 'Ayakkabılar', to: '/koleksiyon/ayakkabilar' },
  giyim: { label: 'Giyim', to: '/koleksiyon/giyim' },
  aksesuar: { label: 'Aksesuarlar', to: '/koleksiyon/aksesuarlar' }
}
const breadcrumb = computed<BreadcrumbItem[]>(() => {
  const slug = product.value?.categorySlugs.find((item) => (item.split('-').pop() ?? '') in GROUP_CRUMBS)
  const group = slug ? GROUP_CRUMBS[slug.split('-').pop() ?? ''] : undefined
  return [{ label: 'Tüm Ürünler', to: '/koleksiyon/tum-urunler' }, ...(group ? [group] : [])]
})

onMounted(() => {
  if (product.value) catalog.markViewed(product.value.id)
})

usePageSeo(() => ({
  // Orijinal sitedeki sekme başlığı: "Old Skool Check Sırt Çantası Black/Charcoal • Vans Türkiye"
  title: product.value ? `${titleCase(product.value.name)} ${product.value.color.name}` : 'Ürün',
  description: product.value ? product.value.description.slice(0, 155) : 'Ürün detayı',
  image: product.value?.images[0],
  type: 'product'
}))

// Arama motorları için yapılandırılmış ürün verisi
useHead(() => ({
  script: product.value
    ? [
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: product.value.name,
            sku: product.value.id,
            color: product.value.color.name,
            image: product.value.images.map((image) => toAbsoluteUrl(image, siteUrl)),
            description: product.value.description,
            aggregateRating: { '@type': 'AggregateRating', ratingValue: product.value.rating, reviewCount: product.value.reviewCount },
            offers: { '@type': 'Offer', priceCurrency: 'TRY', price: product.value.price, availability: 'https://schema.org/InStock' }
          })
        }
      ]
    : []
}))
</script>

<template>
  <div class="pdp">
    <div v-if="pending && !product" class="state-center"><AppSpinner :size="36" /></div>
    <div v-else-if="error || !product" class="page-section">
      <ErrorState :message="errorText || 'Ürün yüklenemedi.'" @retry="refresh()" />
    </div>
    <template v-else>
      <div class="pdp__top">
        <ProductGallery :images="product.images" :alt="`${product.name} ${product.color.name}`" />
        <div class="pdp__panel">
          <ProductBuyBox :product="product" :variants="variants" :breadcrumb="breadcrumb" class="pdp__buybox" />
        </div>
      </div>
      <div class="pdp__bottom">
        <ProductDetails :product="product" />
        <ReviewSection :product="product" />
      </div>
      <ProductRail v-if="similar.length" title="Benzer Ürünler" :products="similar" />
    </template>
  </div>
</template>

<style scoped>
.pdp {
  padding-bottom: 64px;
}

.pdp__top {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(320px, 408px);
  align-items: start;
}

.pdp__panel {
  align-self: stretch;
}

.pdp__buybox {
  position: sticky;
  top: var(--header-offset, var(--header-h));
  transition: top 0.3s ease;
}

.pdp__bottom {
  display: grid;
  gap: 48px;
  padding: 40px var(--page-pad) 0;
}

@media (max-width: 1023px) {
  .pdp__top {
    grid-template-columns: minmax(0, 1fr);
  }

  .pdp__buybox {
    position: static;
  }
}
</style>
