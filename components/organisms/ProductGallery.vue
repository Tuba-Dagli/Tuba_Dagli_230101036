<script setup lang="ts">
// Organism: ürün görsel galerisi — masaüstünde iki sütunlu ızgara, mobilde kaydırmalı;
// görsele tıklayınca büyük görüntüleyici açılır.
const props = defineProps<{ images: string[]; alt: string; badge?: string | null }>()

const zoomIndex = ref<number | null>(null)
const slider = ref<HTMLElement | null>(null)
const current = ref(0)

function onSliderScroll(): void {
  const el = slider.value
  if (!el) return
  current.value = Math.round(el.scrollLeft / el.clientWidth)
}

function zoomStep(delta: number): void {
  if (zoomIndex.value === null) return
  const count = props.images.length
  zoomIndex.value = (zoomIndex.value + delta + count) % count
}

const onKey = (event: KeyboardEvent): void => {
  if (zoomIndex.value === null) return
  if (event.key === 'Escape') zoomIndex.value = null
  if (event.key === 'ArrowRight') zoomStep(1)
  if (event.key === 'ArrowLeft') zoomStep(-1)
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKey)
  document.body.classList.remove('is-locked')
})
watch(zoomIndex, (value) => document.body.classList.toggle('is-locked', value !== null))
</script>

<template>
  <div class="gallery">
    <p v-if="badge" class="gallery__badge"><AppBadge :text="badge" /></p>
    <div ref="slider" class="gallery__grid" @scroll.passive="onSliderScroll">
      <button
        v-for="(image, index) in images"
        :key="image"
        type="button"
        class="gallery__item"
        :aria-label="`${alt} — görsel ${index + 1}, büyüt`"
        @click="zoomIndex = index"
      >
        <AppImage :src="image" :alt="`${alt} — görsel ${index + 1}`" ratio="1 / 1" :eager="index < 2" />
      </button>
    </div>
    <div class="gallery__dots" aria-hidden="true">
      <span v-for="(image, index) in images" :key="image" :class="{ 'is-active': index === current }"></span>
    </div>

    <Transition name="fade">
      <div v-if="zoomIndex !== null" class="zoom" role="dialog" aria-modal="true" :aria-label="`${alt} büyük görsel`" @click.self="zoomIndex = null">
        <img :src="images[zoomIndex]" :alt="`${alt} — görsel ${zoomIndex + 1}`" />
        <button type="button" class="zoom__close" aria-label="Kapat" @click="zoomIndex = null"><AppIcon name="close" :size="28" /></button>
        <button type="button" class="zoom__nav zoom__nav--prev" aria-label="Önceki görsel" @click="zoomStep(-1)"><AppIcon name="chevron-left" :size="32" /></button>
        <button type="button" class="zoom__nav zoom__nav--next" aria-label="Sonraki görsel" @click="zoomStep(1)"><AppIcon name="chevron-right" :size="32" /></button>
        <p class="zoom__count">{{ zoomIndex + 1 }} / {{ images.length }}</p>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.gallery {
  position: relative;
}

.gallery__badge {
  position: absolute;
  top: 12px;
  left: 12px;
  z-index: 2;
}

.gallery__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px;
}

.gallery__item {
  display: block;
  padding: 0;
  background: var(--c-surface);
  border: 0;
  cursor: zoom-in;
}

.gallery__dots {
  display: none;
}

.zoom {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  display: grid;
  place-items: center;
  background: #fff;
}

.zoom img {
  max-width: min(92vw, 1100px);
  max-height: 92vh;
  object-fit: contain;
}

.zoom__close,
.zoom__nav {
  position: absolute;
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  padding: 0;
  background: #fff;
  border: 0;
}

.zoom__close {
  top: 16px;
  right: 16px;
}

.zoom__nav {
  top: 50%;
  transform: translateY(-50%);
}

.zoom__nav--prev {
  left: 16px;
}

.zoom__nav--next {
  right: 16px;
}

.zoom__count {
  position: absolute;
  bottom: 20px;
  font-size: 14px;
}

@media (max-width: 1023px) {
  .gallery__grid {
    display: flex;
    gap: 0;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: none;
  }

  .gallery__grid::-webkit-scrollbar {
    display: none;
  }

  .gallery__item {
    flex: 0 0 100%;
    scroll-snap-align: start;
  }

  .gallery__dots {
    display: flex;
    justify-content: center;
    gap: 6px;
    padding: 10px 0;
  }

  .gallery__dots span {
    width: 6px;
    height: 6px;
    background: var(--c-line);
    border-radius: 50%;
  }

  .gallery__dots span.is-active {
    background: var(--c-dark);
  }
}
</style>
