<script setup lang="ts">
// Molecule: sipariş tutarları tablosu
const props = withDefaults(
  defineProps<{ subtotal: number; discount: number; shippingFee: number; total: number; shippingLabel?: string }>(),
  { shippingLabel: 'Kargo' }
)
const text = computed(() => ({
  gross: formatPrice(props.subtotal + props.discount),
  discount: formatPrice(props.discount),
  shipping: props.shippingFee === 0 ? 'Ücretsiz' : formatPrice(props.shippingFee),
  total: formatPrice(props.total)
}))
</script>

<template>
  <dl class="totals">
    <div class="totals__row">
      <dt>Ara toplam</dt>
      <dd>{{ text.gross }}</dd>
    </div>
    <div v-if="discount > 0" class="totals__row totals__row--discount">
      <dt>İndirim</dt>
      <dd>-{{ text.discount }}</dd>
    </div>
    <div class="totals__row">
      <dt>{{ shippingLabel }}</dt>
      <dd>{{ text.shipping }}</dd>
    </div>
    <div class="totals__row totals__row--total">
      <dt>Toplam</dt>
      <dd>{{ text.total }}<small>KDV dahil</small></dd>
    </div>
  </dl>
</template>

<style scoped>
.totals {
  margin: 0;
}

.totals__row {
  display: flex;
  justify-content: space-between;
  padding: 6px 0;
  font-size: 14px;
}

dd {
  margin: 0;
  text-align: right;
}

.totals__row--discount dd {
  color: var(--c-sale);
}

.totals__row--total {
  margin-top: 8px;
  padding-top: 14px;
  border-top: 1px solid var(--c-line);
  font-size: 18px;
  font-weight: 700;
}

small {
  display: block;
  color: var(--c-muted);
  font-size: 12px;
  font-weight: 400;
}
</style>
