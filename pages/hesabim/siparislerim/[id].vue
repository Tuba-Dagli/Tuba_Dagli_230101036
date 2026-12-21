<script setup lang="ts">
// Sipariş detayı (CSR, iç içe dinamik rota)
import type { Order } from '~/types'

const route = useRoute()
const auth = useAuthStore()
const id = String(route.params.id)

const order = ref<Order | null>(null)
const loading = ref(true)
const errorMessage = ref('')

async function load(): Promise<void> {
  const uid = auth.user?.uid
  if (!uid) return
  loading.value = true
  errorMessage.value = ''
  try {
    order.value = await useServices().data.getOrder(uid, id)
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Sipariş yüklenemedi.'
  } finally {
    loading.value = false
  }
}
onMounted(load)

const meta = computed(() =>
  order.value
    ? {
        date: formatDate(order.value.createdAt),
        status: ORDER_STATUS_LABELS[order.value.status] ?? order.value.status,
        installments: order.value.payment.installments === 1 ? 'Tek çekim' : `${order.value.payment.installments} taksit`
      }
    : null
)
useSeoMeta({ title: () => `Sipariş ${id}`, robots: 'noindex' })
</script>

<template>
  <section>
    <NuxtLink to="/hesabim/siparislerim" class="order__back"><AppIcon name="chevron-left" :size="16" /> Siparişlerim</NuxtLink>
    <div v-if="loading" class="state-center"><AppSpinner /></div>
    <ErrorState v-else-if="errorMessage" :message="errorMessage" @retry="load" />
    <EmptyState v-else-if="!order || !meta" icon="package" :title="`${id} numaralı sipariş bulunamadı.`">
      <AppButton to="/hesabim/siparislerim" variant="outline">Tüm siparişler</AppButton>
    </EmptyState>
    <template v-else>
      <header class="order__head">
        <AppHeading :level="1" variant="page">Sipariş {{ order.id }}</AppHeading>
        <p>{{ meta.date }} · {{ meta.status }}</p>
      </header>
      <OrderTimeline :status="order.status" class="order__timeline" />
      <div class="order__grid">
        <div class="order__box">
          <h2>Ürünler</h2>
          <CartItemRow v-for="item in order.items" :key="item.key" :item="item" compact readonly />
        </div>
        <div class="order__side">
          <div class="order__box">
            <h2>Teslimat adresi</h2>
            <p>
              {{ order.shippingAddress.firstName }} {{ order.shippingAddress.lastName }}<br />
              {{ order.shippingAddress.line }}<br />
              {{ order.shippingAddress.neighborhood }}, {{ order.shippingAddress.district }} / {{ order.shippingAddress.city }}<br />
              {{ order.shippingAddress.phone }}
            </p>
          </div>
          <div class="order__box">
            <h2>Ödeme</h2>
            <p>{{ order.payment.cardHolder }} · **** {{ order.payment.cardLast4 }} · {{ meta.installments }}</p>
            <p class="order__muted">{{ order.shipping.name }}</p>
            <OrderTotals :subtotal="order.subtotal" :discount="order.discount" :shipping-fee="order.shippingFee" :total="order.total" />
          </div>
        </div>
      </div>
    </template>
  </section>
</template>

<style scoped>
.order__back {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 16px;
  color: var(--c-text);
  font-size: 14px;
}

.order__head p {
  margin-top: 4px;
  color: var(--c-muted-2);
}

.order__timeline {
  margin: 28px 0;
}

.order__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 20px;
  align-items: start;
}

.order__side {
  display: grid;
  gap: 16px;
}

.order__box {
  padding: 20px;
  background: var(--c-surface);
  font-size: 14px;
  line-height: 21px;
}

.order__box h2 {
  margin-bottom: 10px;
  font-size: 16px;
  font-weight: 600;
}

.order__muted {
  color: var(--c-muted);
}

@media (max-width: 1279px) {
  .order__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
