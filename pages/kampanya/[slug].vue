<script setup lang="ts">
// Kampanya sayfası (SSR): kampanya filtresiyle ürün listesi
import type { ApiResponse, Campaign, ProductQuery } from '~/types'

const route = useRoute()
const api = useApi()
const slug = String(route.params.slug)

const { data: campaign, error, refresh } = await useAsyncData(`campaign:${slug}`, () =>
  api<ApiResponse<Campaign>>(`/campaigns/${slug}`).then((r) => r.data)
)
throwIfNotFound(error.value, 'Kampanya')
const errorText = computed(() => (error.value ? apiErrorMessage(error.value) : ''))
const baseQuery = computed<ProductQuery>(() => ({ ...(campaign.value?.filter ?? {}), sort: campaign.value?.filter.isNew ? 'newest' : undefined }))
const endsText = computed(() => (campaign.value ? formatDate(campaign.value.endsAt) : ''))

usePageSeo(() => ({
  title: campaign.value?.title ?? 'Kampanya',
  description: campaign.value?.description ?? 'Kampanya ürünleri',
  image: campaign.value?.banner
}))
</script>

<template>
  <div class="campaign">
    <div v-if="error" class="page-section"><ErrorState :message="errorText" @retry="refresh()" /></div>
    <template v-else-if="campaign">
      <header class="campaign__hero">
        <img :src="campaign.banner" :alt="campaign.title" />
        <div class="campaign__text">
          <AppBadge :text="campaign.badge" tone="sale" />
          <p class="campaign__subtitle">{{ campaign.subtitle }}</p>
          <p class="campaign__ends">Kampanya {{ endsText }} tarihine kadar geçerlidir.</p>
        </div>
      </header>
      <div class="campaign__crumbs">
        <Breadcrumb :items="[{ label: 'Ana Sayfa', to: '/' }, { label: 'Kampanyalar', to: '/kampanya' }, { label: campaign.title }]" />
      </div>
      <ProductListing :fetch-key="`campaign:${slug}`" :title="campaign.title" :description="campaign.description" :base-query="baseQuery" />
    </template>
    <div v-else class="state-center" aria-busy="true"><AppSpinner :size="36" /></div>
  </div>
</template>

<style scoped>
.campaign__hero {
  position: relative;
  max-height: 380px;
  overflow: hidden;
  color: #fff;
  background: #1b1b1b;
}

.campaign__hero img {
  width: 100%;
  height: 380px;
  object-fit: cover;
  opacity: 0.85;
}

.campaign__text {
  position: absolute;
  bottom: 28px;
  left: var(--page-pad);
}

.campaign__subtitle {
  margin-top: 10px;
  font-family: var(--font-display);
  font-size: clamp(32px, 4vw, 60px);
  font-weight: 600;
  line-height: 1;
  text-transform: uppercase;
}

.campaign__ends {
  margin-top: 8px;
  font-size: 14px;
}

.campaign__crumbs {
  padding: 12px var(--page-pad) 0;
}

@media (max-width: 767px) {
  .campaign__hero img {
    height: 240px;
  }
}
</style>
