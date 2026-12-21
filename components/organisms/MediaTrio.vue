<script setup lang="ts">
// Organism: koyu zeminde yan yana eşit medya kartları (ilk ödevdeki MediaTrio; Snow › Kadın Koleksiyonu / video / …).
// Kart görsel ya da sessiz video olabilir; başlık üst ortada, künye altta. Video kartında alt ortada ilerleme
// çubuğu, sağ altta oynat/duraklat düğmesi vardır. Hedefi olan kartın tamamı tıklanabilir.
import type { MediaTrioSection } from '~/types'

const props = defineProps<{ section: MediaTrioSection }>()

const failed = ref<Record<number, boolean>>({})
const paused = ref<Record<number, boolean>>({})
const playing = ref<Record<number, boolean>>({})
const progress = ref<Record<number, number>>({})
const columns = computed(() => ({ '--media-trio-cols': String(props.section.items.length) }))

function toggle(index: number): void {
  paused.value = { ...paused.value, [index]: !paused.value[index] }
}
</script>

<template>
  <section class="media-trio" :aria-label="section.title || undefined" :style="columns">
    <article v-for="(item, index) in section.items" :key="index" class="media-trio__card" :class="{ 'is-link': item.to }">
      <AppVideo
        v-if="item.kind === 'video' && item.video"
        class="media-trio__media"
        :src="item.video"
        :poster="item.poster ?? ''"
        :label="item.label"
        :playing="!paused[index]"
        lazy
        @state="playing[index] = $event"
        @progress="progress[index] = $event"
      />
      <img
        v-else-if="item.image && !failed[index]"
        class="media-trio__media"
        :src="item.image"
        :alt="item.alt"
        loading="lazy"
        @error="failed[index] = true"
      />
      <span v-else class="media-trio__media media-trio__slot" aria-hidden="true"></span>

      <NuxtLink v-if="item.to" :to="item.to" class="media-trio__link" :aria-label="item.title || item.alt || item.label" />

      <h2 v-if="item.title" class="media-trio__title" :class="{ 'is-dark': item.titleTheme === 'dark' }">{{ item.title }}</h2>

      <p v-if="item.credit.length" class="media-trio__credit" :class="{ 'is-center': item.creditAlign === 'center' }">
        <span v-for="line in item.credit" :key="line">{{ line }}</span>
      </p>

      <template v-if="item.kind === 'video' && item.video">
        <span class="media-trio__progress" aria-hidden="true">
          <span class="media-trio__progress-fill" :style="{ transform: `scaleX(${progress[index] ?? 0})` }"></span>
        </span>
        <button
          type="button"
          class="media-trio__toggle"
          :aria-label="playing[index] ? 'Videoyu duraklat' : 'Videoyu oynat'"
          @click="toggle(index)"
        >
          <svg v-if="playing[index]" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12" /></svg>
          <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path class="is-fill" d="M8 5l11 7-11 7z" /></svg>
        </button>
      </template>
    </article>
  </section>
</template>

<style scoped>
.media-trio {
  display: grid;
  grid-template-columns: repeat(var(--media-trio-cols, 3), minmax(0, 1fr));
  gap: clamp(9.6px, 1.05vw, 16px);
  padding: clamp(12.8px, 1.3vw, 20px) clamp(12.8px, 1.6vw, 24px) clamp(25.6px, 2.8vw, 41.6px);
  background: #262424;
}

.media-trio__card {
  position: relative;
  overflow: hidden;
  aspect-ratio: 4 / 5;
  color: #fff;
  background: #3a3737;
}

.media-trio__media {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.media-trio__slot {
  background: #4a4646;
}

.media-trio__card.is-link:hover img.media-trio__media {
  transform: scale(1.02);
}

.media-trio__link {
  position: absolute;
  inset: 0;
  z-index: 1;
}

.media-trio__link:focus-visible {
  outline: 3px solid #fff;
  outline-offset: -6px;
}

.media-trio__title,
.media-trio__credit {
  position: absolute;
  z-index: 2;
  margin: 0;
  pointer-events: none;
  text-shadow: 0 1px 8px rgba(0, 0, 0, 0.25);
}

.media-trio__title {
  top: clamp(19.2px, 3.4vw, 51.2px);
  right: 9.6px;
  left: 9.6px;
  font-family: var(--font-display);
  font-size: clamp(16px, 1.65vw, 25.6px);
  font-weight: 700;
  line-height: 1.1;
  text-align: center;
  white-space: pre-line;
}

.media-trio__title.is-dark {
  color: #2b2b2b;
  font-weight: 500;
  text-shadow: none;
}

.media-trio__credit {
  bottom: clamp(8px, 0.9vw, 12.8px);
  left: clamp(8px, 1.5vw, 24px);
  display: flex;
  flex-direction: column;
  font-family: var(--font-display);
  font-size: clamp(10.9px, 1vw, 14.7px);
  font-weight: 700;
  line-height: 1.15;
}

.media-trio__credit span + span {
  font-weight: 500;
}

.media-trio__credit.is-center {
  right: 9.6px;
  bottom: clamp(24px, 2.4vw, 35.2px);
  left: 9.6px;
  align-items: center;
  text-align: center;
}

.media-trio__progress {
  position: absolute;
  bottom: clamp(16px, 1.4vw, 20.8px);
  left: 50%;
  z-index: 2;
  width: clamp(28.8px, 2.4vw, 36.8px);
  height: 4px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.35);
  border-radius: 3px;
  transform: translateX(-50%);
  pointer-events: none;
}

.media-trio__progress-fill {
  display: block;
  width: 100%;
  height: 100%;
  background: #fff;
  transform-origin: left center;
  transition: transform 0.25s linear;
}

.media-trio__toggle {
  position: absolute;
  right: clamp(8px, 0.9vw, 12.8px);
  bottom: clamp(8px, 0.9vw, 12.8px);
  z-index: 3;
  display: grid;
  place-items: center;
  width: 27.2px;
  height: 27.2px;
  padding: 0;
  color: #222;
  background: rgba(255, 255, 255, 0.85);
  border: 1px solid rgba(0, 0, 0, 0.15);
  border-radius: 50%;
}

.media-trio__toggle:hover {
  background: #fff;
}

.media-trio__toggle:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 3px;
}

.media-trio__toggle svg {
  width: 12.8px;
  height: 12.8px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.media-trio__toggle .is-fill {
  fill: currentColor;
}

@media (max-width: 720px) {
  .media-trio {
    grid-template-columns: 1fr;
  }
}

@media (prefers-reduced-motion: reduce) {
  .media-trio__media,
  .media-trio__progress-fill {
    transition: none;
  }
}
</style>
