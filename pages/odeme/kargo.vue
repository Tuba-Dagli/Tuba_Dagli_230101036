<script setup lang="ts">
// Ödeme 2. adım (CSR): kargo seçeneği (Express API: /shipping-options)
const checkout = useCheckoutStore()
const catalog = useCatalogStore()
const cart = useCartStore()

const loading = ref(true)
const errorMessage = ref('')
const selected = ref(checkout.state.shippingOptionId || 'standart')

async function load(): Promise<void> {
  loading.value = true
  errorMessage.value = ''
  try {
    await catalog.loadShippingOptions()
  } catch (error) {
    errorMessage.value = apiErrorMessage(error)
  } finally {
    loading.value = false
  }
}
onMounted(load)

const options = computed(() =>
  catalog.shippingOptions.map((option) => {
    const fee = shippingFeeFor(cart.totals.subtotal, option)
    return { ...option, fee, feeText: fee === 0 ? 'Ücretsiz' : formatPrice(fee) }
  })
)
const selectedOption = computed(() => catalog.shippingOptions.find((option) => option.id === selected.value) ?? null)
const fee = computed(() => shippingFeeFor(cart.totals.subtotal, selectedOption.value))
const address = computed(() => checkout.state.shippingAddress)

function next(): void {
  if (!selectedOption.value) return
  checkout.setShippingOption(selected.value)
  void navigateTo('/odeme/kart')
}

useSeoMeta({ title: 'Kargo Seçimi', robots: 'noindex' })
</script>

<template>
  <div class="step-layout">
    <section>
      <AppHeading :level="1" variant="page">Kargo Seçimi</AppHeading>

      <div v-if="address" class="step__address">
        <div>
          <p class="step__label">Teslimat adresi</p>
          <p>{{ address.firstName }} {{ address.lastName }} — {{ address.line }}, {{ address.district ? `${address.district} / ` : '' }}{{ address.city }}</p>
        </div>
        <NuxtLink to="/odeme/adres">Değiştir</NuxtLink>
      </div>

      <div v-if="loading" class="state-center"><AppSpinner /></div>
      <ErrorState v-else-if="errorMessage" :message="errorMessage" @retry="load" />
      <EmptyState v-else-if="!options.length" icon="truck" title="Kargo seçeneği bulunamadı." />
      <fieldset v-else class="step__options">
        <legend class="visually-hidden">Kargo seçenekleri</legend>
        <div v-for="option in options" :key="option.id" class="step__option" :class="{ 'is-selected': selected === option.id }">
          <AppRadio v-model="selected" :value="option.id" name="shipping">
            <span class="step__option-name">{{ option.name }}</span>
            <span class="step__option-desc">{{ option.description }} · {{ option.eta }}</span>
          </AppRadio>
          <strong>{{ option.feeText }}</strong>
        </div>
      </fieldset>

      <div class="step__actions">
        <AppButton variant="outline" to="/odeme/adres">Geri</AppButton>
        <AppButton size="lg" :disabled="!selectedOption" @click="next">Ödeme Adımına Geç</AppButton>
      </div>
    </section>
    <CheckoutSummary :shipping-fee="fee" :shipping-label="selectedOption?.name ?? 'Kargo'" />
  </div>
</template>

<style scoped>
.step-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 400px;
  gap: 40px;
  align-items: start;
}

.step__address {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  margin: 16px 0 24px;
  padding: 16px;
  background: var(--c-surface);
  font-size: 14px;
}

.step__address a {
  color: var(--c-text);
  white-space: nowrap;
}

.step__label {
  margin-bottom: 4px;
  font-weight: 600;
}

.step__options {
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  border: 0;
}

.step__option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px;
  border: 0.8px solid var(--c-line);
}

.step__option.is-selected {
  border-color: var(--c-dark);
  box-shadow: inset 0 0 0 1px var(--c-dark);
}

.step__option-name {
  display: block;
  font-weight: 600;
}

.step__option-desc {
  display: block;
  color: var(--c-muted);
  font-size: 13px;
}

.step__actions {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 24px;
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
