<script setup lang="ts">
// Atom: başlık (sayfa başlığı, bölüm başlığı veya dar "display" yazı tipi)
withDefaults(defineProps<{ level?: 1 | 2 | 3 | 4; variant?: 'page' | 'section' | 'display' | 'small' }>(), {
  level: 2,
  variant: 'section'
})
</script>

<template>
  <component :is="`h${level}`" class="heading" :class="`heading--${variant}`"><slot /></component>
</template>

<style scoped>
.heading--page {
  font-size: 24px;
  font-weight: 400;
  line-height: 30.72px;
}

.heading--section {
  font-size: 24px;
  font-weight: 500;
  line-height: 30px;
}

.heading--display {
  font-family: var(--font-display);
  font-size: clamp(40px, 5vw, 72px);
  font-weight: 500;
  line-height: 0.95;
}

.heading--small {
  font-size: 16px;
  font-weight: 500;
  line-height: 21px;
}
</style>
