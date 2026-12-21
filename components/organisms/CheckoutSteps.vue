<script setup lang="ts">
// Organism: ödeme adım göstergesi. Hangi adımda olunduğunu rotadan, tamamlanan adımları
// checkout store'dan okur; böylece checkout layout'u veri içermeyen bir şablon olarak kalır.
import type { CheckoutStep } from '~/types'

const route = useRoute()
const checkout = useCheckoutStore()

const STEPS: Array<{ key: CheckoutStep; label: string }> = [
  { key: 'adres', label: 'Adres' },
  { key: 'kargo', label: 'Kargo' },
  { key: 'kart', label: 'Ödeme' }
]
const current = computed<CheckoutStep>(() => {
  const step = route.path.split('/')[2]
  return step === 'kargo' || step === 'kart' ? step : 'adres'
})
</script>

<template>
  <div v-if="route.path.startsWith('/odeme')" class="checkout-steps">
    <StepIndicator :steps="STEPS" :current="current" :completed="checkout.completedSteps" />
  </div>
</template>

<style scoped>
.checkout-steps {
  padding: 20px var(--page-pad);
  border-bottom: 1px solid var(--c-line);
}
</style>
