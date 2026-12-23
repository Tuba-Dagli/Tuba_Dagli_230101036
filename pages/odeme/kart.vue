<script setup lang="ts">
// Ödeme 3. adım (CSR): kart formu → sipariş Firestore "orders" koleksiyonuna yazılır → onay sayfası
import type { CardInput } from '~/types'
import type { NewOrder } from '~/services/contracts'
import { STANDARD_SHIPPING_FEE } from '~/utils/checkout'

const auth = useAuthStore()
const cart = useCartStore()
const checkout = useCheckoutStore()
const catalog = useCatalogStore()
const toast = useToast()

const placing = ref(false)
const errorMessage = ref('')

onMounted(() => {
  catalog.loadShippingOptions().catch(() => undefined)
})

const shippingOption = computed(
  () =>
    catalog.shippingOptions.find((option) => option.id === checkout.state.shippingOptionId) ?? {
      id: 'standart',
      name: 'Standart Teslimat',
      description: 'Siparişin 2-4 iş günü içinde kargoda.',
      price: STANDARD_SHIPPING_FEE,
      eta: '2-4 iş günü'
    }
)
const fee = computed(() => shippingFeeFor(cart.totals.subtotal, shippingOption.value))
const total = computed(() => Math.round((cart.totals.subtotal + fee.value) * 100) / 100)

async function placeOrder(card: CardInput): Promise<void> {
  const user = auth.user
  const shipping = checkout.state.shippingAddress
  // Misafir siparişinde kullanıcı yoktur; sipariş "guestOrders" koleksiyonuna yazılır
  const guest = !auth.isLoggedIn && checkout.state.guest
  if ((!user && !guest) || !shipping) {
    void navigateTo('/odeme/adres')
    return
  }
  placing.value = true
  errorMessage.value = ''
  try {
    const address = { ...shipping, id: 'teslimat' }
    const data = useServices().data
    const input: NewOrder = {
      uid: guest || !user ? 'misafir' : user.uid,
      email: checkout.state.email || user?.email || '',
      items: cart.items.map((item) => ({ ...item })),
      shippingAddress: address,
      billingAddress: checkout.state.billingAddress ? { ...checkout.state.billingAddress, id: 'fatura' } : address,
      shipping: { ...shippingOption.value, price: fee.value },
      payment: { method: 'card', cardHolder: card.holder, cardLast4: card.number.slice(-4), installments: card.installments },
      subtotal: cart.totals.subtotal,
      discount: cart.totals.discount,
      shippingFee: fee.value,
      total: total.value,
      ...(checkout.state.invoice ? { invoice: { ...checkout.state.invoice } } : {})
    }
    const order = guest ? await data.createGuestOrder(input) : await data.createOrder(input)
    if (guest) checkout.completeGuestOrder(order)
    else checkout.completeOrder(order.id)
    cart.clear()
    toast.success('Siparişin alındı!')
    await navigateTo(`/siparis-onay/${order.id}`, { replace: true })
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Sipariş oluşturulamadı. Lütfen tekrar dene.'
  } finally {
    placing.value = false
  }
}

useSeoMeta({ title: 'Ödeme', robots: 'noindex' })
</script>

<template>
  <div class="step-layout">
    <section>
      <AppHeading :level="1" variant="page">Ödeme</AppHeading>
      <p class="step__lead">Kargo: <strong>{{ shippingOption.name }}</strong> · <NuxtLink to="/odeme/kargo">Değiştir</NuxtLink></p>
      <p v-if="errorMessage" class="step__error" role="alert">{{ errorMessage }}</p>
      <PaymentForm :total="total" :loading="placing" @submit="placeOrder" />
    </section>
    <CheckoutSummary :shipping-fee="fee" :shipping-label="shippingOption.name" />
  </div>
</template>

<style scoped>
.step-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 400px;
  gap: 40px;
  align-items: start;
}

.step__lead {
  margin: 8px 0 20px;
  font-size: 14px;
}

.step__lead a {
  color: var(--c-text);
}

.step__error {
  margin-bottom: 16px;
  padding: 10px 12px;
  color: var(--c-sale);
  background: var(--c-error-bg);
  font-size: 14px;
}

@media (max-width: 1023px) {
  .step-layout {
    grid-template-columns: minmax(0, 1fr);
  }

  .step-layout > :last-child {
    order: -1;
  }
}
</style>
