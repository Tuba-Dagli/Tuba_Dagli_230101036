<script setup lang="ts">
// Kampanyalar (SSR): yürürlükteki kampanyalar
import type { ApiResponse, Campaign } from '~/types'

const api = useApi()
const { data, status, error, refresh } = await useAsyncData('campaigns', () => api<ApiResponse<Campaign[]>>('/campaigns').then((r) => r.data), { lazy: true })
const errorText = computed(() => (error.value ? apiErrorMessage(error.value) : ''))
const dateRange = (campaign: Campaign): string => `${formatDate(campaign.startsAt)} – ${formatDate(campaign.endsAt)}`

usePageSeo({ title: 'Kampanyalar', description: 'Outlet, yeni gelenler, çok satanlar ve sezon seçkileri.' })
</script>

<template>
  <section class="page-section">
    <Breadcrumb :items="[{ label: 'Ana Sayfa', to: '/' }, { label: 'Kampanyalar' }]" />
    <AppHeading :level="1" variant="page" class="campaigns__title">Kampanyalar</AppHeading>
    <div v-if="status === 'pending'" class="campaigns__grid">
      <AppSkeleton v-for="index in 6" :key="index" ratio="16 / 9" />
    </div>
    <ErrorState v-else-if="error" :message="errorText" @retry="refresh()" />
    <EmptyState v-else-if="!data?.length" title="Şu an aktif kampanya yok." text="Yeni kampanyalar için e-bültene kaydolabilirsin." />
    <ul v-else class="campaigns__grid">
      <li v-for="campaign in data" :key="campaign.slug">
        <NuxtLink :to="`/kampanya/${campaign.slug}`" class="campaigns__card">
          <AppImage :src="campaign.banner" :alt="campaign.title" ratio="16 / 9" />
          <AppBadge :text="campaign.badge" tone="dark" class="campaigns__badge" />
          <span class="campaigns__name">{{ campaign.title }}</span>
          <span class="campaigns__subtitle">{{ campaign.subtitle }}</span>
          <span class="campaigns__date">{{ dateRange(campaign) }}</span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.campaigns__title {
  margin: 8px 0 24px;
}

.campaigns__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 24px 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.campaigns__card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: var(--c-text);
  text-decoration: none;
}

.campaigns__badge {
  position: absolute;
  top: 12px;
  left: 12px;
}

.campaigns__name {
  margin-top: 8px;
  font-size: 20px;
  font-weight: 600;
}

.campaigns__subtitle {
  font-size: 15px;
}

.campaigns__date {
  color: var(--c-muted);
  font-size: 12px;
}

@media (max-width: 1023px) {
  .campaigns__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 575px) {
  .campaigns__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
