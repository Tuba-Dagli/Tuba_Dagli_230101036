<script setup lang="ts">
// Organism: kahraman slaytı — otomatik geçiş, duraklatma, oklar ve noktalar (hedef sitedeki tam ekran düzen).
// Slaytta video varsa görsel yerine sessiz video oynar; duraklat düğmesi videoyu da durdurur.
// band: spor sayfalarındaki daha alçak, tam genişlik video şeridi (tüm başlıklar h2).
import type { Banner } from '~/types'

const props = withDefaults(defineProps<{ slides: Banner[]; interval?: number; band?: boolean; label?: string }>(), {
  interval: 6000,
  band: false,
  label: 'Kampanyalar'
})
const hasVideo = computed(() => props.slides.some((slide) => Boolean(slide.video)))

const active = ref(0)
const playing = ref(true)
// İlk açılışı hızlandırmak için videolar ve gizli slaytların görselleri sayfa yüklendikten sonra indirilir
const mediaReady = ref(false)
const allowMedia = (): void => {
  mediaReady.value = true
}
let timer: ReturnType<typeof setInterval> | undefined

const go = (index: number): void => {
  const count = props.slides.length
  if (!count) return
  active.value = (index + count) % count
}
const next = (): void => go(active.value + 1)
const prev = (): void => go(active.value - 1)

function start(): void {
  stop()
  if (playing.value && props.slides.length > 1) timer = setInterval(next, props.interval)
}
function stop(): void {
  if (timer) clearInterval(timer)
  timer = undefined
}
function togglePlay(): void {
  playing.value = !playing.value
  start()
}
function select(index: number): void {
  go(index)
  start()
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) playing.value = false
  start()
  if (document.readyState === 'complete') allowMedia()
  else window.addEventListener('load', allowMedia, { once: true })
})
onBeforeUnmount(() => {
  stop()
  window.removeEventListener('load', allowMedia)
})

// Dokunmatik kaydırma
let touchX = 0
const onTouchStart = (event: TouchEvent): void => {
  touchX = event.touches[0]?.clientX ?? 0
}
const onTouchEnd = (event: TouchEvent): void => {
  const delta = (event.changedTouches[0]?.clientX ?? 0) - touchX
  if (Math.abs(delta) < 40) return
  if (delta < 0) select(active.value + 1)
  else select(active.value - 1)
}
</script>

<template>
  <section
    class="hero"
    :class="{ 'hero--band': band }"
    aria-roledescription="carousel"
    :aria-label="label"
    @touchstart.passive="onTouchStart"
    @touchend="onTouchEnd"
  >
    <div
      v-for="(slide, index) in slides"
      :key="slide.id"
      class="hero__slide"
      :class="[{ 'is-active': index === active }, `hero__slide--${slide.theme}`]"
      role="group"
      aria-roledescription="slide"
      :aria-label="`${index + 1} / ${slides.length}`"
      :aria-hidden="index !== active"
    >
      <AppVideo
        v-if="slide.video"
        class="hero__img"
        :src="slide.video"
        :poster="index === 0 || mediaReady ? slide.image : undefined"
        :priority="index === 0 && !band"
        :label="slide.title"
        :playing="mediaReady && playing && index === active"
        lazy
      />
      <img
        v-else-if="index === 0 || mediaReady"
        class="hero__img"
        :src="slide.image"
        :alt="slide.title"
        :loading="index === 0 && !band ? 'eager' : 'lazy'"
        :fetchpriority="index === 0 && !band ? 'high' : undefined"
      />
      <div class="hero__shade" aria-hidden="true"></div>
      <div class="hero__caption">
        <component :is="index === 0 && !band ? 'h1' : 'h2'" class="hero__title">{{ slide.title }}</component>
        <NuxtLink :to="slide.ctaLink" class="hero__cta" :tabindex="index === active ? undefined : -1">{{ slide.ctaLabel }}</NuxtLink>
      </div>
    </div>

    <template v-if="slides.length > 1">
      <button type="button" class="hero__arrow hero__arrow--prev" aria-label="Önceki kampanya" @click="select(active - 1)">
        <AppIcon name="chevron-left" :size="28" />
      </button>
      <button type="button" class="hero__arrow hero__arrow--next" aria-label="Sonraki kampanya" @click="select(active + 1)">
        <AppIcon name="chevron-right" :size="28" />
      </button>
      <div class="hero__controls">
        <button
          v-for="(slide, index) in slides"
          :key="slide.id"
          type="button"
          class="hero__dot"
          :class="{ 'is-active': index === active }"
          :aria-label="`${index + 1}. kampanya: ${slide.title}`"
          :aria-current="index === active"
          @click="select(index)"
        ></button>
      </div>
    </template>
    <template v-if="slides.length > 1 || hasVideo">
      <button type="button" class="hero__play" :aria-label="playing ? 'Slaytı duraklat' : 'Slaytı oynat'" @click="togglePlay">
        <svg v-if="playing" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="2.6" /></svg>
        <svg v-else viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M7 5l12 7-12 7z" fill="currentColor" /></svg>
      </button>
    </template>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  height: 100vh;
  height: 100svh;
  min-height: 520px;
  overflow: hidden;
  color: #fff;
  background: #1b1b1b;
}

.hero__slide {
  position: absolute;
  inset: 0;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.7s ease, visibility 0.7s;
}

.hero__slide.is-active {
  opacity: 1;
  visibility: visible;
}

.hero__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero__shade {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(to top, rgba(0, 0, 0, 0.45), transparent 45%),
    linear-gradient(to bottom, rgba(0, 0, 0, 0.3), transparent 120px);
}

.hero__slide--light .hero__shade {
  background:
    linear-gradient(to top, rgba(0, 0, 0, 0.35), transparent 40%),
    linear-gradient(to bottom, rgba(0, 0, 0, 0.3), transparent 120px);
}

.hero__caption {
  position: absolute;
  bottom: 56px;
  left: clamp(16px, 1.6vw, 28px);
  max-width: min(760px, 88vw);
}

.hero__title {
  font-family: var(--font-display);
  font-size: clamp(2.25rem, 3.6vw, 3.75rem);
  font-weight: 600;
  line-height: 1.05;
}

.hero__cta {
  display: inline-block;
  margin-top: 10px;
  color: #fff;
  font-size: 15px;
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 4px;
}

.hero__arrow {
  position: absolute;
  top: 50%;
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  padding: 0;
  color: #fff;
  background: rgba(0, 0, 0, 0.25);
  border: 0;
  transform: translateY(-50%);
  opacity: 0;
  transition: opacity 0.2s ease;
}

.hero:hover .hero__arrow,
.hero__arrow:focus-visible {
  opacity: 1;
}

.hero__arrow--prev {
  left: 12px;
}

.hero__arrow--next {
  right: 12px;
}

.hero__controls {
  position: absolute;
  bottom: 24px;
  left: 50%;
  display: flex;
  align-items: center;
  gap: 6px;
  transform: translateX(-50%);
}

.hero__dot {
  width: 6px;
  height: 6px;
  padding: 0;
  background: rgba(255, 255, 255, 0.7);
  border: 0;
  border-radius: 3px;
  transition: width 0.3s ease, background-color 0.3s ease;
}

.hero__dot.is-active {
  width: 36px;
  background: #fff;
}

.hero__play {
  position: absolute;
  right: 16px;
  bottom: 14px;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  color: #000;
  background: rgba(255, 255, 255, 0.85);
  border: 0;
  border-radius: 50%;
}

.hero--band {
  height: min(62vh, 640px);
  min-height: 380px;
}

.hero--band .hero__title {
  font-size: clamp(1.75rem, 2.6vw, 2.5rem);
}

@media (hover: none) {
  .hero__arrow {
    display: none;
  }
}

@media (max-width: 767px) {
  .hero {
    height: 80svh;
  }

  .hero--band {
    height: 60svh;
    min-height: 320px;
  }

  .hero__caption {
    right: 16px;
    bottom: 76px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero__slide {
    transition: none;
  }
}
</style>
