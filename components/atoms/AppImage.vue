<script setup lang="ts">
// Atom: oranı korunan görsel; yüklenemezse nötr bir yer tutucu gösterir
withDefaults(defineProps<{ src: string; alt: string; ratio?: string; fit?: 'cover' | 'contain'; eager?: boolean }>(), {
  ratio: '4 / 5',
  fit: 'cover',
  eager: false
})

const failed = ref(false)
</script>

<template>
  <span class="image" :style="{ aspectRatio: ratio }">
    <img v-if="!failed" :src="src" :alt="alt" :loading="eager ? 'eager' : 'lazy'" draggable="false" :style="{ objectFit: fit }" @error="failed = true" />
    <span v-else class="image__fallback" role="img" :aria-label="alt">{{ alt }}</span>
  </span>
</template>

<style scoped>
.image {
  position: relative;
  display: block;
  width: 100%;
  overflow: hidden;
  background: var(--c-surface);
}

img {
  width: 100%;
  height: 100%;
}

.image__fallback {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  padding: 12px;
  color: var(--c-muted);
  font-size: 12px;
  text-align: center;
}
</style>
