<script setup lang="ts">
// Atom: içerik yüklenirken gösterilen iskelet blok
withDefaults(defineProps<{ width?: string; height?: string; ratio?: string; variant?: 'rect' | 'text' | 'circle' }>(), {
  width: '100%',
  height: undefined,
  ratio: undefined,
  variant: 'rect'
})
</script>

<template>
  <span
    class="skeleton"
    :class="`skeleton--${variant}`"
    :style="{ width, height: height ?? (variant === 'text' ? '14px' : undefined), aspectRatio: ratio }"
    aria-hidden="true"
  ></span>
</template>

<style scoped>
.skeleton {
  display: block;
  background: linear-gradient(90deg, #eeece8 0%, #f7f6f3 50%, #eeece8 100%) 0 0 / 800px 100%;
  animation: shimmer 1.2s linear infinite;
}

.skeleton--text {
  margin: 6px 0;
}

.skeleton--circle {
  border-radius: 50%;
}
</style>
