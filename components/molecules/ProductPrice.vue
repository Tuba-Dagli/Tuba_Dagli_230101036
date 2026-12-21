<script setup lang="ts">
// Molecule: eski fiyat + indirimli fiyat + indirim oranı
const props = withDefaults(defineProps<{ price: number; oldPrice?: number | null; size?: 'sm' | 'md' }>(), { oldPrice: null, size: 'md' })
const rate = computed(() => discountPercent(props.oldPrice, props.price))
</script>

<template>
  <p class="product-price" :class="`product-price--${size}`">
    <template v-if="oldPrice && rate > 0">
      <AppPrice :value="oldPrice" variant="old" :size="size" />
      <AppPrice :value="price" variant="sale" :size="size" />
      <span class="product-price__rate">(-%{{ rate }})</span>
    </template>
    <AppPrice v-else :value="price" :size="size" />
  </p>
</template>

<style scoped>
.product-price {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px 8px;
}

.product-price__rate {
  color: var(--c-sale);
}

.product-price--sm .product-price__rate {
  font-size: 12px;
}

.product-price--md .product-price__rate {
  font-size: 16px;
}
</style>
