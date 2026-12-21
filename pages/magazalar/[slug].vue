<script setup lang="ts">
// Mağaza detayı (SSR): adres, saatler, hizmetler
import type { ApiResponse, Shop } from '~/types'

const route = useRoute()
const api = useApi()
const slug = String(route.params.slug)

const { data: shop, error, refresh } = await useAsyncData(`shop:${slug}`, () => api<ApiResponse<Shop>>(`/shops/${slug}`).then((r) => r.data))
throwIfNotFound(error.value, 'Mağaza')
const errorText = computed(() => (error.value ? apiErrorMessage(error.value) : ''))

usePageSeo(() => ({
  title: shop.value?.name ?? 'Mağaza',
  description: shop.value ? `${shop.value.name}: ${shop.value.address}. Çalışma saatleri ve hizmetler.` : 'Mağaza bilgileri'
}))
</script>

<template>
  <section class="page-section shop">
    <ErrorState v-if="error" :message="errorText" @retry="refresh()" />
    <template v-else-if="shop">
      <Breadcrumb :items="[{ label: 'Ana Sayfa', to: '/' }, { label: 'Mağazalar', to: '/magazalar' }, { label: shop.name }]" />
      <header class="shop__head">
        <AppHeading :level="1" variant="page">{{ shop.name }}</AppHeading>
        <AppBadge v-if="shop.type === 'outlet'" text="Outlet" tone="sale" />
      </header>
      <div class="shop__grid">
        <div class="shop__block">
          <h2>İletişim</h2>
          <p><AppIcon name="pin" :size="18" /> {{ shop.address }}</p>
          <p><AppIcon name="phone" :size="18" /> {{ shop.phone }}</p>
          <p><AppIcon name="mail" :size="18" /> <a :href="`mailto:${shop.email}`">{{ shop.email }}</a></p>
        </div>
        <div class="shop__block">
          <h2>Çalışma saatleri</h2>
          <table class="shop__hours">
            <tbody>
              <tr v-for="row in shop.hours" :key="row.day">
                <th scope="row">{{ row.day }}</th>
                <td>{{ row.open }} – {{ row.close }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="shop__block">
          <h2>Hizmetler</h2>
          <ul>
            <li v-for="service in shop.services" :key="service"><AppIcon name="check" :size="16" /> {{ service }}</li>
          </ul>
        </div>
      </div>
      <AppButton variant="outline" to="/magazalar">Tüm mağazalar</AppButton>
    </template>
    <div v-else class="state-center" aria-busy="true"><AppSpinner :size="36" /></div>
  </section>
</template>

<style scoped>
.shop__head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 8px 0 24px;
}

.shop__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 32px;
}

.shop__block {
  padding: 20px;
  background: var(--c-surface);
}

.shop__block h2 {
  margin-bottom: 12px;
  font-size: 18px;
  font-weight: 600;
}

.shop__block p,
.shop__block li {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
  font-size: 14px;
}

.shop__block ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.shop__block a {
  color: var(--c-link);
}

.shop__hours {
  width: 100%;
  font-size: 14px;
  border-collapse: collapse;
}

.shop__hours th,
.shop__hours td {
  padding: 4px 0;
  text-align: left;
}

.shop__hours th {
  font-weight: 400;
}

@media (max-width: 1023px) {
  .shop__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
