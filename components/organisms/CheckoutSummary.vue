<script setup lang="ts">
// Organism: ödeme adımlarında sağdaki sipariş özeti (mobilde açılır-kapanır)
const props = withDefaults(defineProps<{ shippingFee?: number | null; shippingLabel?: string }>(), {
  shippingFee: null,
  shippingLabel: 'Kargo'
})

const cart = useCartStore()
const open = ref(false)
const fee = computed(() => props.shippingFee ?? cart.totals.shippingFee)
const total = computed(() => Math.round((cart.totals.subtotal + fee.value) * 100) / 100)
const totalText = computed(() => formatPrice(total.value))
</script>

<template>
  <aside class="summary" aria-label="Sipariş özeti">
    <button type="button" class="summary__toggle" :aria-expanded="open" @click="open = !open">
      <span>Sipariş özeti ({{ cart.count }} ürün)</span>
      <strong>{{ totalText }}</strong>
      <AppIcon :name="open ? 'chevron-up' : 'chevron-down'" :size="18" />
    </button>
    <div class="summary__body" :class="{ 'is-open': open }">
      <h2 class="summary__title">Sipariş Özeti</h2>
      <ul class="summary__items">
        <li v-for="item in cart.items" :key="item.key"><CartItemRow :item="item" compact readonly /></li>
      </ul>
      <OrderTotals
        :subtotal="cart.totals.subtotal"
        :discount="cart.totals.discount"
        :shipping-fee="fee"
        :total="total"
        :shipping-label="shippingLabel"
      />
      <slot />
    </div>
  </aside>
</template>

<style scoped>
.summary {
  padding: 24px;
  background: var(--c-surface);
}

.summary__toggle {
  display: none;
}

.summary__title {
  margin-bottom: 12px;
  font-size: 18px;
  font-weight: 600;
}

.summary__items {
  margin: 0 0 16px;
  padding: 0;
  list-style: none;
}

@media (max-width: 1023px) {
  .summary {
    padding: 0;
  }

  .summary__toggle {
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 14px 16px;
    background: var(--c-surface);
    border: 0;
    font-size: 14px;
  }

  .summary__toggle strong {
    margin-left: auto;
  }

  .summary__body {
    display: none;
    padding: 16px;
  }

  .summary__body.is-open {
    display: block;
  }

  .summary__title {
    display: none;
  }
}
</style>
