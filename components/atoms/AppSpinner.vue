<script setup lang="ts">
// Atom: yükleniyor göstergesi
withDefaults(defineProps<{ size?: number; label?: string }>(), { size: 28, label: 'Yükleniyor' })
</script>

<template>
  <span class="spinner" role="status" :style="{ width: `${size}px`, height: `${size}px` }">
    <span class="visually-hidden">{{ label }}</span>
  </span>
</template>

<style scoped>
.spinner {
  display: inline-block;
  border: 2px solid var(--c-line);
  border-top-color: var(--c-text);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
</style>
