<script setup lang="ts">
// Sipariş onayı (CSR, dinamik rota): oluşturulan siparişin özeti.
// Üyenin siparişi Firestore'dan okunur; misafir siparişi ödeme sırasında saklanan özetten gösterilir.
import type { Order } from '~/types'

definePageMeta({ layout: 'checkout' })

const route = useRoute()
const auth = useAuthStore()
const checkout = useCheckoutStore()
const id = String(route.params.id)

const order = ref<Order | null>(null)
const loading = ref(true)
const errorMessage = ref('')

async function load(): Promise<void> {
  await waitForAuthReady()
  const guestOrder = checkout.state.guestOrder
  if (guestOrder?.id === id) {
    order.value = guestOrder
    loading.value = false
    return
  }
  const uid = auth.isLoggedIn ? auth.user?.uid : undefined
  if (!uid) {
    loading.value = false
    return
  }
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

const address = computed(() => order.value?.shippingAddress)
// Misafir formunda mahalle/ilçe alanı yoktur: boş parçalar atlanır
const placeText = computed(() => {
  const value = address.value
  if (!value) return ''
  const local = [value.neighborhood, value.district].filter(Boolean).join(', ')
  return local ? `${local} / ${value.city}` : value.city
})
const dateText = computed(() => (order.value ? formatDate(order.value.createdAt) : ''))

useSeoMeta({ title: 'Siparişin alındı', robots: 'noindex' })
</script>

<template>
  <section class="confirm">
    <div v-if="loading" class="state-center"><AppSpinner /></div>
    <ErrorState v-else-if="errorMessage" :message="errorMessage" @retry="load" />
    <EmptyState v-else-if="!order" icon="package" title="Sipariş bulunamadı." text="Sipariş numarasını kontrol et ya da siparişlerine göz at.">
      <AppButton to="/hesabim/siparislerim">Siparişlerim</AppButton>
    </EmptyState>
    <template v-else>
      <header class="confirm__head">
        <span class="confirm__icon"><AppIcon name="check" :size="32" /></span>
        <AppHeading :level="1" variant="page">Teşekkürler, siparişin alındı!</AppHeading>
        <p>Sipariş numaran <strong>{{ order.id }}</strong> · {{ dateText }}</p>
        <p class="confirm__muted">Bu bir demo siparişidir; ödeme alınmamıştır ve ürün gönderilmeyecektir.</p>
        <p v-if="order.guest" class="confirm__muted">Misafir siparişi: bilgilendirmeler {{ order.email }} adresine gönderilir (demo).</p>
      </header>
      <div class="confirm__grid">
        <div class="confirm__box">
          <h2>Ürünler</h2>
          <CartItemRow v-for="item in order.items" :key="item.key" :item="item" compact readonly />
        </div>
        <div class="confirm__side">
          <div class="confirm__box">
            <h2>Teslimat</h2>
            <p v-if="address">{{ address.firstName }} {{ address.lastName }}<br />{{ address.line }}<br />{{ placeText }}</p>
            <p class="confirm__muted">{{ order.shipping.name }} · {{ order.shipping.eta }}</p>
          </div>
          <div class="confirm__box">
            <h2>Ödeme</h2>
            <p>Kart: **** {{ order.payment.cardLast4 }} · {{ order.payment.installments === 1 ? 'Tek çekim' : `${order.payment.installments} taksit` }}</p>
            <OrderTotals :subtotal="order.subtotal" :discount="order.discount" :shipping-fee="order.shippingFee" :total="order.total" />
          </div>
        </div>
      </div>
      <div class="confirm__actions">
        <AppButton v-if="!order.guest" :to="`/hesabim/siparislerim/${order.id}`" variant="outline">Sipariş detayı</AppButton>
        <AppButton to="/">Alışverişe devam et</AppButton>
      </div>
    </template>
  </section>
</template>

<style scoped>
.confirm__head {
  display: grid;
  justify-items: center;
  gap: 8px;
  margin-bottom: 32px;
  text-align: center;
}

.confirm__icon {
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  color: #fff;
  background: var(--c-success);
  border-radius: 50%;
}

.confirm__muted {
  color: var(--c-muted);
  font-size: 13px;
}

.confirm__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 380px;
  gap: 24px;
  align-items: start;
}

.confirm__side {
  display: grid;
  gap: 16px;
}

.confirm__box {
  padding: 20px;
  background: var(--c-surface);
  font-size: 14px;
  line-height: 21px;
}

.confirm__box h2 {
  margin-bottom: 10px;
  font-size: 16px;
  font-weight: 600;
}

.confirm__actions {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-top: 32px;
}

@media (max-width: 1023px) {
  .confirm__grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
