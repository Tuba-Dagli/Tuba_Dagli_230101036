<script setup lang="ts">
// Seriler (SSR): tüm ürün serileri
import type { ApiResponse, Brand } from '~/types'

const api = useApi()
const { data, status, error, refresh } = await useAsyncData('brands', () => api<ApiResponse<Brand[]>>('/brands').then((r) => r.data), { lazy: true })
const errorText = computed(() => (error.value ? apiErrorMessage(error.value) : ''))

usePageSeo({ title: 'Seriler', description: 'Classics, Premium, Skate Pro ve diğer ürün serilerini keşfet.' })
</script>

<template>
  <section class="page-section">
    <Breadcrumb :items="[{ label: 'Ana Sayfa', to: '/' }, { label: 'Seriler' }]" />
    <AppHeading :level="1" variant="page" class="brands__title">Seriler</AppHeading>
    <div v-if="status === 'pending'" class="brands__grid">
      <AppSkeleton v-for="index in 8" :key="index" ratio="16 / 9" />
    </div>
    <ErrorState v-else-if="error" :message="errorText" @retry="refresh()" />
    <EmptyState v-else-if="!data?.length" title="Henüz seri eklenmemiş." />
    <ul v-else class="brands__grid">
      <li v-for="brand in data" :key="brand.slug">
        <NuxtLink :to="`/marka/${brand.slug}`" class="brands__card">
          <AppImage :src="brand.heroImage" :alt="brand.name" ratio="16 / 9" />
          <span class="brands__name">{{ brand.name }}</span>
          <span class="brands__tagline">{{ brand.tagline }}</span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.brands__title {
  margin: 8px 0 24px;
}

.brands__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.brands__card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: var(--c-text);
  text-decoration: none;
}

.brands__name {
  margin-top: 8px;
  font-size: 18px;
  font-weight: 600;
}

.brands__tagline {
  color: var(--c-muted);
  font-size: 14px;
}

@media (max-width: 1023px) {
  .brands__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 575px) {
  .brands__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
