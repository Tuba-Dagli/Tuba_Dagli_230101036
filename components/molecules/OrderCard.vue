<script setup lang="ts">
// Molecule: sipariş listesi satırı
import type { Order } from '~/types'

const props = defineProps<{ order: Order }>()
const meta = computed(() => ({
  date: formatDate(props.order.createdAt),
  total: formatPrice(props.order.total),
  status: ORDER_STATUS_LABELS[props.order.status] ?? props.order.status,
  count: props.order.items.reduce((sum, item) => sum + item.quantity, 0)
}))
const tone = computed(() => (props.order.status === 'iptal' ? 'sale' : props.order.status === 'teslim-edildi' ? 'success' : 'dark'))
</script>

<template>
  <article class="order-card">
    <header class="order-card__head">
      <div>
        <p class="order-card__id">Sipariş no: <strong>{{ order.id }}</strong></p>
        <p class="order-card__date">{{ meta.date }} · {{ meta.count }} ürün</p>
      </div>
      <AppBadge :text="meta.status" :tone="tone" />
    </header>
    <ul class="order-card__thumbs">
      <li v-for="item in order.items.slice(0, 4)" :key="item.key">
        <AppImage :src="item.image" :alt="item.name" ratio="1 / 1" />
      </li>
    </ul>
    <footer class="order-card__foot">
      <p>Toplam: <strong>{{ meta.total }}</strong></p>
      <AppButton :to="`/hesabim/siparislerim/${order.id}`" variant="outline" size="sm">Sipariş Detayı</AppButton>
    </footer>
  </article>
</template>

<style scoped>
.order-card {
  padding: 16px;
  border: 0.8px solid var(--c-line);
}

.order-card__head,
.order-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.order-card__id {
  font-size: 14px;
}

.order-card__date {
  margin-top: 2px;
  color: var(--c-muted);
  font-size: 13px;
}

.order-card__thumbs {
  display: flex;
  gap: 6px;
  margin: 14px 0;
  padding: 0;
  list-style: none;
}

.order-card__thumbs li {
  width: 64px;
}

.order-card__foot p {
  font-size: 14px;
}
</style>
