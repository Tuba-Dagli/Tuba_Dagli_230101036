// Çok adımlı ödeme akışının durumu (adres → kargo → kart). Sekme kapanana kadar sessionStorage'da tutulur.
// guest: orijinal sitedeki "Misafir olarak ödeme" seçeneği — üye olmadan sipariş verilir.
import type { AddressInput, CheckoutState, CheckoutStep, InvoiceInfo, Order } from '~/types'

const KEY = 'vk-checkout'

const emptyState = (): CheckoutState => ({
  email: '',
  shippingAddress: null,
  billingSameAsShipping: true,
  billingAddress: null,
  shippingOptionId: 'standart',
  lastOrderId: null,
  guest: false,
  guestOrder: null,
  invoice: null
})

export const useCheckoutStore = defineStore('checkout', () => {
  const state = ref<CheckoutState>(emptyState())

  const completedSteps = computed<CheckoutStep[]>(() => {
    const steps: CheckoutStep[] = []
    if (state.value.shippingAddress) steps.push('adres')
    if (state.value.shippingAddress && state.value.shippingOptionId) steps.push('kargo')
    return steps
  })

  function persist(): void {
    writeStorage(KEY, state.value, 'session')
  }

  function hydrate(): void {
    state.value = { ...emptyState(), ...readStorage<Partial<CheckoutState>>(KEY, {}, 'session') }
  }

  function setAddresses(email: string, shipping: AddressInput, billing: AddressInput | null, invoice: InvoiceInfo | null = null): void {
    state.value = {
      ...state.value,
      email,
      invoice,
      shippingAddress: shipping,
      billingSameAsShipping: billing === null,
      billingAddress: billing
    }
    persist()
  }

  function setShippingOption(id: string): void {
    state.value = { ...state.value, shippingOptionId: id }
    persist()
  }

  function completeOrder(orderId: string): void {
    state.value = { ...emptyState(), lastOrderId: orderId }
    persist()
  }

  /** Sepetteki "Misafir olarak ödeme" düğmesi: üye girişi istenmeden ödeme adımlarına geçilir */
  function startGuest(): void {
    state.value = { ...state.value, guest: true }
    persist()
  }

  /** Misafir siparişi tamamlanınca özeti onay sayfası için saklanır */
  function completeGuestOrder(order: Order): void {
    state.value = { ...emptyState(), lastOrderId: order.id, guestOrder: order }
    persist()
  }

  return { state, completedSteps, hydrate, setAddresses, setShippingOption, completeOrder, startGuest, completeGuestOrder }
})
