<script setup lang="ts">
// Atom: ürün etiketi (Yeni, Düşük Stok, İndirim …)
withDefaults(defineProps<{ text: string; tone?: 'brand' | 'sale' | 'dark' | 'muted' | 'success' }>(), { tone: 'brand' })
</script>

<template>
  <span class="badge" :class="`badge--${tone}`">{{ text }}</span>
</template>

<style scoped>
.badge {
  display: inline-block;
  font-size: 12px;
  font-weight: 500;
  line-height: 15.36px;
}

.badge--brand {
  color: var(--c-badge);
}

.badge--sale {
  color: var(--c-sale);
}

.badge--dark {
  padding: 2px 8px;
  color: #fff;
  background: var(--c-dark);
}

.badge--muted {
  color: var(--c-muted);
}

.badge--success {
  color: var(--c-success);
}
</style>
