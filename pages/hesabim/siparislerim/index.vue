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

// Güncel: henüz teslim edilmemiş siparişler; geçmiş: teslim edilen ve iptal edilenler
const tab = ref<'current' | 'past'>('current')
const TABS = [
  { key: 'current', label: 'Güncel siparişlerim', empty: 'Henüz aktif bir siparişiniz bulunmamaktadır.' },
  { key: 'past', label: 'Geçmiş siparişlerim', empty: 'Geçmiş siparişiniz bulunmamaktadır.' }
] as const
const isPast = (order: Order): boolean => order.status === 'teslim-edildi' || order.status === 'iptal'
const visible = computed(() => orders.value.filter((order) => isPast(order) === (tab.value === 'past')))
const emptyText = computed(() => TABS.find((item) => item.key === tab.value)?.empty ?? '')

useSeoMeta({ title: 'Siparişler', robots: 'noindex' })
</script>

<template>
  <section>
    <h1 class="account-title">Siparişler</h1>
    <div class="orders__tabs">
      <button v-for="item in TABS" :key="item.key" type="button" :aria-pressed="tab === item.key" @click="tab = item.key">{{ item.label }}</button>
    </div>
    <div v-if="loading" class="orders__list">
      <AppSkeleton v-for="index in 2" :key="index" height="160px" />
    </div>
    <ErrorState v-else-if="errorMessage" :message="errorMessage" @retry="load" />
    <p v-else-if="!visible.length" class="account-text">{{ emptyText }}</p>
    <div v-else class="orders__list">
      <OrderCard v-for="order in visible" :key="order.id" :order="order" />
    </div>
    <NuxtLink to="/hesabim/yorumlarim" class="orders__reviews">Ürün yorumlarım</NuxtLink>
  </section>
</template>

<style scoped>
.orders__tabs {
  display: flex;
  margin-bottom: 24px;
}

.orders__tabs button {
  padding: 0;
  color: var(--c-ink);
  background: none;
  border: 0;
  font-size: 15px;
  line-height: 20px;
}

.orders__tabs button + button {
  position: relative;
  margin-left: 28px;
}

.orders__tabs button + button::before {
  position: absolute;
  top: 3px;
  bottom: 3px;
  left: -14px;
  border-left: 1px solid #a51c1c;
  content: '';
}

.orders__tabs button:hover,
.orders__tabs button[aria-pressed='true'] {
  text-decoration: underline;
  text-underline-offset: 4px;
}

.orders__list {
  display: grid;
  gap: 12px;
  max-width: 760px;
}

.orders__reviews {
  display: inline-block;
  margin-top: 32px;
  color: var(--c-text);
  font-size: 14px;
}
</style>
