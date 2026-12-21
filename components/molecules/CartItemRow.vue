<script setup lang="ts">
// Molecule: sepet satırı (yalnızca prop/emit; store'a erişmez)
import type { CartItem } from '~/types'

const props = withDefaults(defineProps<{ item: CartItem; compact?: boolean; readonly?: boolean }>(), { compact: false, readonly: false })
const emit = defineEmits<{ quantity: [value: number]; remove: [] }>()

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
      <div v-if="!readonly" class="cart-item__actions">
        <div class="cart-item__qty" role="group" :aria-label="`${item.name} adedi`">
          <button type="button" :disabled="item.quantity <= 1" aria-label="Azalt" @click="emit('quantity', item.quantity - 1)">
            <AppIcon name="minus" :size="14" />
          </button>
          <span>{{ item.quantity }}</span>
          <button type="button" :disabled="item.quantity >= item.maxQuantity" aria-label="Artır" @click="emit('quantity', item.quantity + 1)">
            <AppIcon name="plus" :size="14" />
          </button>
        </div>
        <button type="button" class="cart-item__remove" @click="emit('remove')">
          <AppIcon name="trash" :size="16" />
          <span>Kaldır</span>
        </button>
      </div>
      <p v-else class="cart-item__meta">Adet: {{ item.quantity }}</p>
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

.cart-item__actions {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 10px;
}

.cart-item__qty {
  display: inline-flex;
  align-items: center;
  height: 32px;
  border: 0.8px solid var(--c-line);
}

.cart-item__qty button {
  display: grid;
  place-items: center;
  width: 30px;
  height: 100%;
  padding: 0;
  background: none;
  border: 0;
}

.cart-item__qty button:disabled {
  opacity: 0.35;
}

.cart-item__qty span {
  min-width: 24px;
  font-size: 13px;
  text-align: center;
}

.cart-item__remove {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0;
  background: none;
  border: 0;
  font-size: 12px;
  text-decoration: underline;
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
