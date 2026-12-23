<script setup lang="ts">
// Organism: yatay kaydırmalı sporcu kartları.
// Sporcunun Instagram hesabı varsa kart o hesabı yeni sekmede açar; yoksa sporcu sayfasını açar.
// variant: 'default' (Kaykay/BMX: sağ üstte yuvarlak oklar), 'bleed' (Snow: kenardan kenara, oklar iki yanda),
// 'edge' (Sörf: kartlar sol kenardan başlar). columns: ekranda yan yana tam görünen kart sayısı.
import type { AthleteCarouselSection } from '~/types'

const props = defineProps<{ section: AthleteCarouselSection }>()

const isBleed = computed(() => props.section.variant === 'bleed')
const itemStyle = computed(() =>
  props.section.columns
    ? { flexBasis: `calc((100% - ${(props.section.columns - 1) * 15}px) / ${props.section.columns})` }
    : undefined
)
const titleId = computed(() => `athletes-${props.section.id}`)

const track = ref<HTMLElement | null>(null)
const canPrev = ref(false)
const canNext = ref(false)

function updateArrows(): void {
  const el = track.value
  if (!el) return
  canPrev.value = el.scrollLeft > 2
  canNext.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 2
}

function scrollByPage(direction: 1 | -1): void {
  const el = track.value
  if (!el) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollBy({ left: direction * el.clientWidth * 0.9, behavior: reduce ? 'auto' : 'smooth' })
  setTimeout(updateArrows, reduce ? 0 : 450)
}

let resizeObserver: ResizeObserver | undefined
onMounted(() => {
  updateArrows()
  resizeObserver = new ResizeObserver(updateArrows)
  if (track.value) resizeObserver.observe(track.value)
})
onBeforeUnmount(() => resizeObserver?.disconnect())
</script>

<template>
  <section class="athletes" :class="`athletes--${section.variant}`" :aria-labelledby="titleId">
    <header class="athletes__bar">
      <h2 :id="titleId" class="athletes__title">{{ section.title }}</h2>
      <div v-if="!isBleed" class="athletes__arrows">
        <button type="button" class="athletes__arrow" :disabled="!canPrev" aria-label="Önceki sporcular" @click="scrollByPage(-1)">
          <AppIcon name="chevron-left" :size="16" />
        </button>
        <button type="button" class="athletes__arrow" :disabled="!canNext" aria-label="Sonraki sporcular" @click="scrollByPage(1)">
          <AppIcon name="chevron-right" :size="16" />
        </button>
      </div>
    </header>

    <div class="athletes__viewport">
      <ul ref="track" class="athletes__track" tabindex="0" :aria-label="section.title" @scroll.passive="updateArrows">
        <li v-for="athlete in section.items" :key="athlete.to" class="athletes__item" :class="{ 'athletes__item--cols': section.columns }" :style="itemStyle">
          <a
            v-if="athlete.instagram"
            :href="athlete.instagram"
            target="_blank"
            rel="noopener noreferrer"
            class="athlete-card"
            :aria-label="`${athlete.label} Instagram hesabı (yeni sekmede açılır)`"
          >
            <img v-if="athlete.image" class="athlete-card__img" :src="athlete.image" alt="" loading="lazy" draggable="false" />
            <span v-else class="athlete-card__img athlete-card__slot" aria-hidden="true"></span>
            <span v-if="athlete.name" class="athlete-card__name">{{ athlete.name }}</span>
          </a>
          <NuxtLink v-else :to="athlete.to" class="athlete-card" :aria-label="athlete.label">
            <img v-if="athlete.image" class="athlete-card__img" :src="athlete.image" alt="" loading="lazy" draggable="false" />
            <span v-else class="athlete-card__img athlete-card__slot" aria-hidden="true"></span>
            <span v-if="athlete.name" class="athlete-card__name">{{ athlete.name }}</span>
          </NuxtLink>
        </li>
      </ul>

      <template v-if="isBleed">
        <button v-show="canPrev" type="button" class="athletes__side athletes__side--prev" aria-label="Önceki sporcular" @click="scrollByPage(-1)">
          <AppIcon name="chevron-left" :size="18" />
        </button>
        <button v-show="canNext" type="button" class="athletes__side athletes__side--next" aria-label="Sonraki sporcular" @click="scrollByPage(1)">
          <AppIcon name="chevron-right" :size="18" />
        </button>
      </template>
    </div>
  </section>
</template>

<style scoped>
.athletes {
  padding: clamp(28.8px, 3vw, 44.8px) 0 clamp(32px, 3.4vw, 51.2px);
  color: var(--c-ink);
  background: var(--c-bg);
}

.athletes__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12.8px;
  margin-bottom: 11.2px;
  padding: 0 clamp(11.2px, 1.6vw, 24px);
}

.athletes__title {
  margin: 0;
  font-size: clamp(13.4px, 1.05vw, 16px);
  font-weight: 700;
  line-height: 1.2;
}

.athletes__arrows {
  display: flex;
  gap: 8px;
}

.athletes__arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 0;
  color: var(--c-ink);
  background: var(--c-bg);
  border: 1px solid var(--c-ink);
  border-radius: 50%;
  transition: background 0.2s ease, color 0.2s ease;
}

.athletes__arrow:not(:disabled):hover {
  color: var(--c-bg);
  background: var(--c-ink);
}

.athletes__arrow:disabled {
  color: var(--c-disabled-text);
  border-color: var(--c-line);
  cursor: default;
}

.athletes__viewport {
  position: relative;
}

.athletes__track {
  display: flex;
  gap: 12px;
  margin: 0;
  padding: 0 clamp(11.2px, 1.6vw, 24px);
  overflow-x: auto;
  list-style: none;
  scroll-snap-type: x mandatory;
  scroll-padding: 0 clamp(11.2px, 1.6vw, 24px);
  scrollbar-width: none;
  overscroll-behavior-x: contain;
}

.athletes__track::-webkit-scrollbar {
  display: none;
}

.athletes__item {
  flex: 0 0 clamp(240px, 29vw, 560px);
  min-width: 192px;
  scroll-snap-align: start;
}

.athlete-card {
  position: relative;
  display: block;
  overflow: hidden;
  aspect-ratio: 954 / 1212;
  color: #fff;
  background: #d9d6d1;
}

.athlete-card__img {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
  user-select: none;
}

.athlete-card__slot {
  background: #d9d6d1;
}

.athlete-card:hover .athlete-card__img {
  transform: scale(1.03);
}

.athlete-card::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 30%;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.45), transparent);
  pointer-events: none;
}

.athlete-card__name {
  position: absolute;
  right: 16px;
  bottom: 17.6px;
  left: 16px;
  z-index: 1;
  font-size: clamp(12.8px, 1.05vw, 15.4px);
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 4px;
  transition: opacity 0.2s ease;
}

.athlete-card:hover .athlete-card__name {
  opacity: 0.8;
}

.athletes__arrow:focus-visible,
.athletes__track:focus-visible,
.athlete-card:focus-visible {
  outline: 2px solid #111;
  outline-offset: 3px;
}

/* ---- 'edge' (Sörf) ---- */
.athletes--edge {
  padding-top: clamp(11.2px, 1.2vw, 19.2px);
}

.athletes--edge .athletes__track {
  padding-left: 0;
  scroll-padding-left: 0;
}

.athletes--edge .athletes__item {
  flex-basis: calc((100% - 36px - clamp(11.2px, 1.6vw, 24px)) / 3.37);
}

.athletes--edge .athlete-card__name,
.athletes--bleed .athlete-card__name {
  font-weight: 600;
  text-decoration-thickness: 1px;
}

/* ---- 'bleed' (Snow) ---- */
.athletes--bleed {
  padding-top: clamp(16px, 1.6vw, 24px);
}

.athletes--bleed .athletes__bar {
  margin-bottom: clamp(12.8px, 1.3vw, 19.2px);
}

.athletes--bleed .athletes__title {
  font-size: clamp(16px, 1.3vw, 19.8px);
  font-weight: 400;
}

.athletes--bleed .athletes__track {
  gap: 4px;
  padding: 0;
  scroll-padding: 0;
}

.athletes--bleed .athletes__item {
  flex-basis: calc((100% - 12px) / 3.27);
}

.athletes--bleed .athlete-card::after {
  height: 40%;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.6), transparent);
}

.athletes--bleed .athlete-card__name {
  bottom: clamp(12.8px, 2.2vw, 33.6px);
}

.athletes__side {
  position: absolute;
  top: 50%;
  z-index: 2;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  color: #fff;
  background: rgba(60, 58, 58, 0.55);
  border: 0;
  opacity: 0;
  transform: translateY(-50%);
  transition: opacity 0.2s ease, background-color 0.2s ease;
}

.athletes__viewport:hover .athletes__side,
.athletes__side:focus-visible {
  opacity: 1;
}

.athletes__side:hover {
  background: rgba(30, 28, 28, 0.8);
}

.athletes__side--prev {
  left: 0;
}

.athletes__side--next {
  right: 0;
}

@media (hover: none) {
  .athletes__side {
    opacity: 1;
  }
}

@media (max-width: 720px) {
  .athletes__item,
  .athletes__item--cols {
    flex-basis: 70% !important;
  }

  .athletes__arrow {
    width: 30.4px;
    height: 30.4px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .athletes__arrow,
  .athletes__side,
  .athlete-card__img {
    transition: none;
  }

  .athlete-card:hover .athlete-card__img {
    transform: none;
  }
}
</style>
