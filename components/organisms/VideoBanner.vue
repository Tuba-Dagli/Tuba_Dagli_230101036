<script setup lang="ts">
// Organism: tam genişlik video bloğu (ilk ödevdeki VideoBanner; Kaykay › "Skate Klasikleri", BMX, Sörf).
// Video sessiz ve döngüde oynar; sağ alttaki düğme durdurur/oynatır. Başlık ve bağlantı hedef sayfayı açar.
// Birden fazla video varsa sırayla oynar; alt ortadaki göstergede her video bir parçadır.
// showProgress: tek videoda alt ortada ilerleme çubuğu.
import type { VideoBannerSection } from '~/types'

const props = defineProps<{ section: VideoBannerSection }>()

const playlist = computed(() => props.section.videos.filter((clip) => Boolean(clip.src)))
const current = ref(0)
const progress = ref(0)
const playing = ref(true)
const isPlaying = ref(false)
const clip = computed(() => playlist.value[current.value] ?? null)
const isMulti = computed(() => playlist.value.length > 1)
const hasIndicator = computed(() => playlist.value.length > 0 && (props.section.showProgress || isMulti.value))

function goToVideo(index: number): void {
  current.value = index
  progress.value = 0
}
const nextVideo = (): void => goToVideo((current.value + 1) % playlist.value.length)
const fill = (index: number): string =>
  `scaleX(${index < current.value ? 1 : index === current.value ? progress.value : 0})`
</script>

<template>
  <section class="video-banner" :aria-label="section.title">
    <NuxtLink :to="section.to" class="video-banner__media" tabindex="-1" aria-hidden="true">
      <AppVideo
        v-if="clip?.src"
        :key="clip.src"
        :src="clip.src"
        :poster="clip.poster ?? ''"
        :label="clip.label"
        :playing="playing"
        :loop="!isMulti"
        lazy
        @state="isPlaying = $event"
        @progress="progress = $event"
        @ended="nextVideo"
      />
      <span v-else class="video-banner__slot"></span>
    </NuxtLink>

    <div class="video-banner__caption">
      <h2 class="video-banner__title">
        <NuxtLink :to="section.to" class="video-banner__title-link" :class="{ 'is-plain': !section.underlineTitle }">{{ section.title }}</NuxtLink>
      </h2>
      <NuxtLink v-if="section.cta" :to="section.to" class="video-banner__cta">{{ section.cta }}</NuxtLink>
    </div>

    <div v-if="hasIndicator" class="video-banner__segments" :class="{ 'is-multi': isMulti }">
      <template v-if="isMulti">
        <button
          v-for="(item, index) in playlist"
          :key="`${item.src}-${index}`"
          type="button"
          class="video-banner__segment"
          :aria-label="`${index + 1}. video`"
          :aria-current="index === current ? 'true' : undefined"
          @click="goToVideo(index)"
        >
          <span class="video-banner__segment-fill" :style="{ transform: fill(index) }"></span>
        </button>
      </template>
      <span v-else class="video-banner__segment" aria-hidden="true">
        <span class="video-banner__segment-fill" :style="{ transform: fill(0) }"></span>
      </span>
    </div>

    <button
      v-if="clip"
      type="button"
      class="video-banner__toggle"
      :aria-label="isPlaying ? 'Videoyu durdur' : 'Videoyu oynat'"
      @click="playing = !playing"
    >
      <svg v-if="isPlaying" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" /></svg>
      <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" /></svg>
    </button>
  </section>
</template>

<style scoped>
.video-banner {
  position: relative;
  overflow: hidden;
  width: 100%;
  aspect-ratio: 1080 / 526;
  min-height: 288px;
  max-height: calc(100svh - 32px);
  color: #fff;
  background: #3a3a3a;
}

.video-banner__media,
.video-banner__slot {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
}

.video-banner__slot {
  background: #3a3a3a;
}

.video-banner::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 35%;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.35), transparent);
  pointer-events: none;
}

.video-banner__caption {
  position: absolute;
  bottom: clamp(44.8px, 4vw, 60.8px);
  left: clamp(16px, 1.6vw, 24px);
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 11.2px;
}

.video-banner__title {
  margin: 0;
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 500;
  line-height: 1.1;
}

.video-banner__title-link {
  color: inherit;
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 5px;
}

.video-banner__title-link.is-plain {
  text-decoration: none;
}

.video-banner__cta {
  color: #fff;
  font-size: 16px;
  font-weight: 500;
  text-decoration: underline;
  text-underline-offset: 6px;
}

.video-banner__title-link:hover,
.video-banner__cta:hover {
  opacity: 0.8;
}

.video-banner__segments {
  position: absolute;
  bottom: 12.8px;
  left: 50%;
  z-index: 2;
  display: flex;
  gap: 4.8px;
  transform: translateX(-50%);
}

.video-banner__segment {
  display: block;
  width: 40px;
  height: 5.6px;
  padding: 0;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.45);
  border: 0;
  border-radius: 4px;
}

.is-multi .video-banner__segment {
  cursor: pointer;
}

.video-banner__segment-fill {
  display: block;
  width: 100%;
  height: 100%;
  background: #fff;
  border-radius: inherit;
  transform-origin: left center;
  transition: transform 0.25s linear;
}

.video-banner__toggle {
  position: absolute;
  right: 14.4px;
  bottom: 22.4px;
  z-index: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  color: #111;
  background: rgba(255, 255, 255, 0.85);
  border: 1px solid rgba(0, 0, 0, 0.15);
  border-radius: 50%;
}

.video-banner__toggle svg {
  width: 12.8px;
  height: 12.8px;
  fill: currentColor;
  stroke: currentColor;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.video-banner__title-link:focus-visible,
.video-banner__cta:focus-visible,
.video-banner__toggle:focus-visible,
.video-banner__segment:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 3px;
}

@media (max-width: 720px) {
  .video-banner {
    aspect-ratio: 4 / 5;
    min-height: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .video-banner__segment-fill {
    transition: none;
  }
}
</style>
