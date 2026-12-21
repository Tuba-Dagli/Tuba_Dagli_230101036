<script setup lang="ts">
// Atom: tek fiyat (normal, indirimli ya da üstü çizili eski fiyat)
const props = withDefaults(defineProps<{ value: number; variant?: 'regular' | 'sale' | 'old'; size?: 'sm' | 'md' | 'lg' }>(), {
  variant: 'regular',
  size: 'md'
})
const text = computed(() => formatPrice(props.value))
</script>

<template>
  <component :is="variant === 'old' ? 's' : 'span'" class="price" :class="[`price--${variant}`, `price--${size}`]">
    <span v-if="variant === 'old'" class="visually-hidden">Eski fiyat:</span>{{ text }}
  </component>
</template>

<style scoped>
.price {
  white-space: nowrap;
}

.price--sm {
  font-size: 12px;
}

.price--md {
  font-size: 16px;
  line-height: 24px;
}

.price--lg {
  font-size: 20px;
  font-weight: 500;
}

.price--regular {
  color: var(--c-text);
}

.price--sale {
  color: var(--c-sale);
}

.price--old {
  color: var(--c-muted-2);
}
</style>
