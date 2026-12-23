<script setup lang="ts">
// Atom: oranı korunan görsel; yüklenemezse nötr bir yer tutucu gösterir
withDefaults(defineProps<{ src: string; alt: string; ratio?: string; fit?: 'cover' | 'contain'; eager?: boolean; priority?: boolean }>(), {
  ratio: '4 / 5',
  fit: 'cover',
  eager: false,
  // priority: sayfanın en büyük ilk görseli; tarayıcı önce bunu indirir
  priority: false
})

const failed = ref(false)
</script>

<template>
  <span class="image" :style="{ aspectRatio: ratio }">
    <img v-if="!failed" :src="src" :alt="alt" :loading="eager || priority ? 'eager' : 'lazy'" :fetchpriority="priority ? 'high' : undefined" draggable="false" :style="{ objectFit: fit }" @error="failed = true" />
    <span v-else class="image__fallback" role="img" :aria-label="alt">{{ alt }}</span>
  </span>
</template>

<style scoped>
.image {
  position: relative;
  display: block;
  width: 100%;
  overflow: hidden;
  background: var(--c-media);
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
  color: #707070;
  font-size: 12px;
  text-align: center;
}
</style>
