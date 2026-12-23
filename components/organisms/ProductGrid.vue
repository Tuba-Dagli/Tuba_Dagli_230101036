<script setup lang="ts">
// Organism: ürün ızgarası — favori ve hızlı bakış davranışlarını store'lara bağlar
import type { Product } from '~/types'

withDefaults(defineProps<{ products: Product[]; loading?: boolean; skeletons?: number; columns?: 2 | 3 | 4 }>(), {
  loading: false,
  skeletons: 8,
  columns: 4
})

const ui = useUiStore()
const { isFavorite, toggleFavorite } = useFavorites()
</script>

<template>
  <ul class="grid" :class="`grid--${columns}`" :aria-busy="loading">
    <template v-if="loading">
      <li v-for="index in skeletons" :key="`s-${index}`"><ProductCardSkeleton /></li>
    </template>
    <template v-else>
      <li v-for="(product, index) in products" :key="product.id">
        <ProductCard
          :product="product"
          :favorite="isFavorite(product.id)"
          :eager="index < 4"
          :priority="index < 2"
          @toggle-favorite="toggleFavorite(product.id, product.name)"
          @quick-view="ui.openQuickView(product.id)"
        />
      </li>
    </template>
  </ul>
</template>

<style scoped>
.grid {
  display: grid;
  grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
  gap: 32px 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.grid--4 {
  --cols: 4;
}

.grid--3 {
  --cols: 3;
}

.grid--2 {
  --cols: 2;
}

@media (max-width: 1279px) {
  .grid--4 {
    --cols: 3;
  }
}

@media (max-width: 1023px) {
  .grid--4,
  .grid--3 {
    --cols: 2;
  }
}

@media (max-width: 575px) {
  .grid {
    gap: 28px 6px;
  }
}
</style>
