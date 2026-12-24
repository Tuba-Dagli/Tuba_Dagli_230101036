<script setup lang="ts">
// Molecule: sepetteki ürün satırı (yalnızca prop/emit; store'a erişmez).
// Sepet sayfasında gri kutu içinde yan yana; "mini" iken yandan açılan mini sepetin düzeni.
import type { CartItem } from '~/types'

const props = withDefaults(defineProps<{ item: CartItem; mini?: boolean }>(), { mini: false })
const emit = defineEmits<{ quantity: [value: number]; remove: [] }>()

const to = computed(() => `/urun/${props.item.slug}`)
const totalText = computed(() => formatPrice(props.item.price * props.item.quantity))
const quantityLabel = computed(() => `${props.item.name} adedi`)
const quantity = computed({ get: () => props.item.quantity, set: (value: number) => emit('quantity', value) })
</script>

<template>
  <article v-if="mini" class="mini-line">
    <div class="mini-line__head">
      <NuxtLink :to="to" class="mini-line__name">{{ item.name }}</NuxtLink>
      <strong>{{ totalText }}</strong>
    </div>
    <div class="mini-line__body">
      <NuxtLink :to="to" class="mini-line__image" tabindex="-1" aria-hidden="true"><AppImage :src="item.image" alt="" ratio="1 / 1" /></NuxtLink>
      <div>
        <p class="mini-line__meta">Beden: {{ item.size }}</p>
        <QuantitySelector v-model="quantity" class="mini-line__qty" :max="item.maxQuantity" :label="quantityLabel" removable @remove="emit('remove')" />
      </div>
    </div>
  </article>

  <article v-else class="line">
    <NuxtLink :to="to" class="line__image"><AppImage :src="item.image" :alt="item.name" /></NuxtLink>
    <div class="line__info">
      <NuxtLink :to="to" class="line__name">{{ item.name }}</NuxtLink>
      <p>Beden: {{ item.size }}</p>
      <p>Renk: {{ item.colorName }}</p>
    </div>
    <div class="line__actions">
      <button type="button" class="line__remove" :aria-label="`${item.name} ürününü sil`" @click="emit('remove')"><AppIcon name="trash" :size="20" /> Sil</button>
      <QuantitySelector v-model="quantity" :max="item.maxQuantity" :label="quantityLabel" />
    </div>
    <p class="line__price">{{ totalText }}</p>
  </article>
</template>

<style scoped>
.line {
  display: grid;
  grid-template-columns: 100px minmax(0, 1fr) auto 150px;
  gap: 10px;
  align-items: center;
  padding: 16px 20px;
  background: var(--c-surface);
  border: 1px solid var(--c-line);
}

.line__info {
  font-size: 14px;
  line-height: 21px;
}

.line__name {
  display: inline-block;
  margin-bottom: 8px;
  color: var(--c-text);
  font-size: 18px;
  font-weight: 700;
  text-decoration: none;
  text-transform: uppercase;
}

.line__actions {
  display: flex;
  align-items: center;
  gap: 14px;
}

.line__remove {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 6px 0;
  color: var(--c-text);
  background: none;
  border: 0;
  font-size: 13px;
}

.line__price {
  font-size: 16px;
  text-align: center;
}

.mini-line {
  padding: 20px 0;
  border-bottom: 1px solid var(--c-line);
}

.mini-line__head {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  font-size: 14px;
  white-space: nowrap;
}

.mini-line__name {
  color: var(--c-text);
  font-weight: 700;
  text-decoration: none;
  text-transform: uppercase;
  white-space: normal;
}

.mini-line__body {
  display: grid;
  grid-template-columns: 88px minmax(0, 1fr);
  gap: 16px;
  margin-top: 8px;
}

.mini-line__meta {
  margin-bottom: 12px;
  font-size: 13px;
}

.mini-line__qty {
  --qty-size: 42px;
}

@media (max-width: 767px) {
  .line {
    grid-template-columns: 90px minmax(0, 1fr);
    padding: 12px;
  }

  .line__image {
    grid-row: 1 / 4;
    align-self: start;
  }

  .line__name {
    font-size: 16px;
  }

  .line__price {
    text-align: left;
  }
}
</style>
