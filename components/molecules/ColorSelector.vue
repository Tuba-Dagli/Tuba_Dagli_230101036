<script setup lang="ts">
// Molecule: renk varyantları (her renk ayrı ürün sayfasıdır, küçük görselle bağlanır)
import type { Product } from '~/types'

defineProps<{ variants: Array<Pick<Product, 'id' | 'slug' | 'color' | 'images'>>; currentId: string }>()
</script>

<template>
  <ul class="colors">
    <li v-for="variant in variants" :key="variant.id">
      <NuxtLink
        :to="`/urun/${variant.slug}`"
        class="colors__item"
        :class="{ 'is-current': variant.id === currentId }"
        :aria-current="variant.id === currentId ? 'true' : undefined"
        :title="variant.color.name"
      >
        <AppImage :src="variant.images[0] ?? ''" :alt="variant.color.name" ratio="4 / 5" />
      </NuxtLink>
    </li>
  </ul>
</template>

<style scoped>
.colors {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.colors__item {
  display: block;
  border: 1px solid transparent;
}

.colors__item.is-current,
.colors__item:hover {
  border-color: var(--c-text);
}
</style>
