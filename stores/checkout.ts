// Çok adımlı ödeme akışının durumu (adres → kargo → kart). Sekme kapanana kadar sessionStorage'da tutulur.
import type { AddressInput, CheckoutState, CheckoutStep } from '~/types'

const KEY = 'vk-checkout'

const emptyState = (): CheckoutState => ({
  email: '',
  shippingAddress: null,
  billingSameAsShipping: true,
  billingAddress: null,
  shippingOptionId: 'standart',
  lastOrderId: null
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

  function setAddresses(email: string, shipping: AddressInput, billing: AddressInput | null): void {
    state.value = {
      ...state.value,
      email,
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

  return { state, completedSteps, hydrate, setAddresses, setShippingOption, completeOrder }
})
