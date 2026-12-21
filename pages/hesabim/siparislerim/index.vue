<script setup lang="ts">
// Siparişlerim (CSR): Firestore "orders" (uid'e göre), yeniden eskiye
import type { Order } from '~/types'

const auth = useAuthStore()
const orders = ref<Order[]>([])
const loading = ref(true)
const errorMessage = ref('')

async function load(): Promise<void> {
  const uid = auth.user?.uid
  if (!uid) return
  loading.value = true
  errorMessage.value = ''
  try {
    orders.value = await useServices().data.listOrders(uid)
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Siparişler yüklenemedi.'
  } finally {
    loading.value = false
  }
}
onMounted(load)
useSeoMeta({ title: 'Siparişlerim', robots: 'noindex' })
</script>

<template>
  <section>
    <AppHeading :level="1" variant="page">Siparişlerim</AppHeading>
    <div v-if="loading" class="orders__list">
      <AppSkeleton v-for="index in 3" :key="index" height="160px" />
    </div>
    <ErrorState v-else-if="errorMessage" :message="errorMessage" @retry="load" />
    <EmptyState v-else-if="!orders.length" icon="package" title="Henüz siparişin yok." text="İlk siparişini verdiğinde burada görebilirsin.">
      <AppButton to="/koleksiyon/yeni-gelenler">Alışverişe başla</AppButton>
    </EmptyState>
    <div v-else class="orders__list">
      <OrderCard v-for="order in orders" :key="order.id" :order="order" />
    </div>
  </section>
</template>

<style scoped>
.orders__list {
  display: grid;
  gap: 12px;
  margin-top: 20px;
}
</style>
