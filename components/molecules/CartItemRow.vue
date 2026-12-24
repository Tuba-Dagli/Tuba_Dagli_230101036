<script setup lang="ts">
// Molecule: sipariş satırı (ödeme özeti, sipariş onayı, sipariş ayrıntısı). Sepetteki satır CartLine'dır.
import type { CartItem } from '~/types'

const props = withDefaults(defineProps<{ item: CartItem; compact?: boolean }>(), { compact: false })

const lineTotal = computed(() => props.item.price * props.item.quantity)
</script>

<template>
  <article class="cart-item" :class="{ 'cart-item--compact': compact }">
    <NuxtLink :to="`/urun/${item.slug}`" class="cart-item__image">
      <AppImage :src="item.image" :alt="item.name" />
    </NuxtLink>
    <div class="cart-item__info">
      <NuxtLink :to="`/urun/${item.slug}`" class="cart-item__name">{{ item.name }}</NuxtLink>
      <p class="cart-item__meta">Renk: {{ item.colorName }}</p>
      <p class="cart-item__meta">Beden: {{ item.size }}</p>
      <p class="cart-item__meta">Adet: {{ item.quantity }}</p>
    </div>
    <div class="cart-item__price">
      <AppPrice v-if="item.oldPrice" :value="item.oldPrice * item.quantity" variant="old" size="sm" />
      <AppPrice :value="lineTotal" :variant="item.oldPrice ? 'sale' : 'regular'" :size="compact ? 'sm' : 'md'" />
    </div>
  </article>
</template>

<style scoped>
.cart-item {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr) auto;
  gap: 16px;
  padding: 16px 0;
  border-bottom: 1px solid var(--c-line);
}

.cart-item--compact {
  grid-template-columns: 80px minmax(0, 1fr) auto;
  gap: 12px;
}

.cart-item__name {
  display: block;
  margin-bottom: 6px;
  color: var(--c-text);
  font-size: 16px;
  font-weight: 500;
  text-decoration: none;
}

.cart-item--compact .cart-item__name {
  font-size: 14px;
}

.cart-item__meta {
  color: var(--c-muted);
  font-size: 12px;
  line-height: 18px;
}

.cart-item__price {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

@media (max-width: 767px) {
  .cart-item {
    grid-template-columns: 90px minmax(0, 1fr);
  }

  .cart-item__price {
    grid-column: 2;
    align-items: flex-start;
  }
}
</style>
