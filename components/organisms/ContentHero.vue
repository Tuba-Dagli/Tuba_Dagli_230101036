<script setup lang="ts">
// Organism: içerik sayfasının tam genişlik kahraman alanı.
// Görsel ya da sessiz video + sol altta (veya sağda) büyük başlık, açıklama ve bağlantı.
// Hedef verilirse kahramanın tamamı tıklanabilir olur. Görsel yoksa nötr bir yuva gösterilir.
import type { HeroSection } from '~/types'

const props = defineProps<{ section: HeroSection }>()

const imageFailed = ref(false)
watch(
  () => props.section.image,
  () => {
    imageFailed.value = false
  }
)
// Video: orijinaldeki gibi alt ortada ilerleme çubuğu, sağ altta duraklat düğmesi
const paused = ref(false)
const playing = ref(false)
const progress = ref(0)
const style = computed(() => (props.section.aspect ? { aspectRatio: props.section.aspect } : undefined))
</script>

<template>
  <section
    class="page-hero"
    :class="[`page-hero--${section.layout}`, `page-hero--${section.theme}`, { 'page-hero--has-aspect': section.aspect }]"
    :style="style"
    :aria-label="section.title"
  >
    <AppVideo
      v-if="section.video"
      class="page-hero__media"
      :src="section.video"
      :poster="section.poster ?? ''"
      :label="section.alt"
      :playing="!paused"
      @state="playing = $event"
      @progress="progress = $event"
    />
    <img
      v-else-if="section.image && !imageFailed"
      class="page-hero__media"
      :src="section.image"
      :alt="section.alt"
      fetchpriority="high"
      @error="imageFailed = true"
    />
    <div v-else class="page-hero__media page-hero__slot" aria-hidden="true"></div>

    <div class="page-hero__caption">
      <h1 class="page-hero__title">{{ section.title }}</h1>
      <p v-if="section.text" class="page-hero__text">{{ section.text }}</p>
      <NuxtLink
        v-if="section.cta && section.to"
        :to="section.to"
        class="page-hero__cta"
        :class="{ 'page-hero__cta--button': section.ctaStyle === 'button' }"
      >{{ section.cta }}</NuxtLink>
    </div>

    <!-- Sol alt künye (ör. fotoğraftaki sporcu) -->
    <p v-if="section.credit.length" class="page-hero__credit">
      <span v-for="line in section.credit" :key="line">{{ line }}</span>
    </p>

    <template v-if="section.video">
      <span class="page-hero__progress" aria-hidden="true"><span :style="{ transform: `scaleX(${progress})` }"></span></span>
      <button type="button" class="page-hero__toggle" :aria-label="playing ? 'Videoyu duraklat' : 'Videoyu oynat'" @click="paused = playing">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="playing ? 'M9 6v12M15 6v12' : 'M8 5l11 7-11 7z'" /></svg>
      </button>
    </template>

    <!-- Kahramanın tamamını kaplayan bağlantı -->
    <NuxtLink v-if="section.to" :to="section.to" class="page-hero__link" :aria-label="section.title" tabindex="-1" />
  </section>
</template>

<style scoped>
.page-hero {
  position: relative;
  overflow: hidden;
  width: 100%;
  aspect-ratio: 16 / 9;
  min-height: 336px;
  color: #fff;
  background: #d9d6d1;
}

.page-hero__media {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.page-hero__slot {
  background: #d9d6d1;
}

/* Başlık okunsun diye altta hafif koyulaşma */
.page-hero::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 40%;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.35), transparent);
  pointer-events: none;
}

.page-hero__link {
  position: absolute;
  inset: 0;
  z-index: 2;
}

.page-hero__caption {
  position: absolute;
  right: clamp(16px, 2.6vw, 40px);
  bottom: clamp(16px, 3vw, 38.4px);
  left: clamp(16px, 2.6vw, 40px);
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 9.6px;
}

.page-hero__title {
  margin: 0;
  /* Veride \n ile yazılan satır sonları korunur (ör. BMX: iki satırlı başlık) */
  white-space: pre-line;
  font-family: var(--font-display);
  font-size: clamp(40px, 4.4vw, 64px);
  font-weight: 500;
  line-height: 1.05;
  letter-spacing: -0.01em;
}

.page-hero__text {
  margin: 0;
  font-size: 20px;
  font-weight: 500;
  line-height: 1.4;
}

/* Bağlantı, kahramanı kaplayan tıklama alanının üstünde durur */
.page-hero__cta {
  position: relative;
  z-index: 3;
  margin-top: 3.2px;
  color: #fff;
  font-size: 20px;
  font-weight: 500;
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 6px;
}

.page-hero__cta:hover {
  opacity: 0.85;
}

.page-hero__progress {
  position: absolute;
  bottom: 24px;
  left: 50%;
  z-index: 1;
  width: 40px;
  height: 5px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.4);
  border-radius: 3px;
  transform: translateX(-50%);
}

.page-hero__progress span {
  display: block;
  height: 100%;
  background: #fff;
  transform-origin: left center;
}

.page-hero__toggle {
  position: absolute;
  right: 16px;
  bottom: 16px;
  z-index: 3;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  color: #222;
  background: rgba(255, 255, 255, 0.85);
  border: 0;
  border-radius: 50%;
}

.page-hero__toggle svg {
  width: 16px;
  height: 16px;
  fill: currentColor;
  stroke: currentColor;
  stroke-width: 2;
}

/* ---- Sağda, dikeyde ortalı başlık + buton (ör. Snow) ---- */
.page-hero--has-aspect {
  max-height: none;
  min-height: 0;
}

.page-hero--right .page-hero__caption {
  top: 50%;
  right: clamp(16px, 1.6vw, 27.2px);
  bottom: auto;
  left: auto;
  align-items: stretch;
  gap: 8px;
  transform: translateY(-38%);
}

/* Koyu yazı: açık görsel üstünde, alttaki koyulaşma kapatılır */
.page-hero--dark {
  color: #222;
}

.page-hero--dark::after {
  display: none;
}

.page-hero--dark .page-hero__title {
  font-size: clamp(25.6px, 2.6vw, 41px);
  font-weight: 700;
}

.page-hero--dark .page-hero__cta:not(.page-hero__cta--button) {
  color: #222;
}

/* Koyu zeminli, beyaz yazılı buton */
.page-hero__cta--button {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  margin-top: 0;
  padding: 0 25.6px;
  color: #fff;
  background: #2b2b2b;
  font-size: clamp(12.2px, 1vw, 14.1px);
  font-weight: 700;
  text-decoration: none;
  transition: background-color 0.2s ease;
}

.page-hero__cta--button:hover {
  background: #000;
  opacity: 1;
}

.page-hero__credit {
  position: absolute;
  bottom: clamp(11.2px, 1.6vw, 19.2px);
  left: clamp(12.8px, 1.6vw, 24px);
  z-index: 1;
  display: flex;
  flex-direction: column;
  margin: 0;
  font-size: 10.9px;
  line-height: 1.35;
  pointer-events: none;
}

@media (max-width: 720px) {
  .page-hero {
    aspect-ratio: 4 / 5;
    min-height: 0;
  }

  .page-hero--has-aspect {
    aspect-ratio: 4 / 5 !important;
  }

  .page-hero--right .page-hero__caption {
    top: auto;
    right: 16px;
    bottom: 51.2px;
    left: 16px;
    transform: none;
  }
}
</style>
