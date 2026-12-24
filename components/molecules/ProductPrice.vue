<script setup lang="ts">
// Molecule: eski fiyat + indirimli fiyat
const props = withDefaults(defineProps<{ price: number; oldPrice?: number | null; size?: 'sm' | 'md' }>(), { oldPrice: null, size: 'md' })
const onSale = computed(() => props.oldPrice !== null && props.oldPrice > props.price)
</script>

<template>
  <p class="product-price" :class="`product-price--${size}`">
    <template v-if="oldPrice && onSale">
      <AppPrice :value="oldPrice" variant="old" :size="size" />
      <AppPrice :value="price" variant="sale" :size="size" />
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
</style>
