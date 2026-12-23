<script setup lang="ts">
// Organism: Yılbaşı Hediye Rehberi (orijinal vans.com.tr/hediye-rehberi düzeni).
// Tam ekran video + "İlham almak için kaydır" → koyu zeminde iki eğik polaroid ve metin → "Ailemizle tanış"
// → 4 aile bölümü (yapışkan aile fotoğrafı + hediye kartları) → "Daha Fazlasını Keşfet" ve "SSS" akordeonları.
// Kartlar hediye önerisi sayfasını (/hediye-rehberi/<kişi>) açar.
import type { GiftCard, GiftGuide } from '~/types'

const props = defineProps<{ guide: GiftGuide }>()

// Orijinaldeki gibi ekran genişliğine göre video: masaüstü (≥1024), tablet (≥768), telefon (dikey)
const bp = ref<'d' | 't' | 'm'>('d')
function updateBp(): void {
  const width = window.innerWidth
  bp.value = width >= 1024 ? 'd' : width >= 768 ? 't' : 'm'
}
const root = ref<HTMLElement | null>(null)
const heroEl = ref<HTMLVideoElement | null>(null)
let heroTimer: ReturnType<typeof setTimeout> | undefined

// SSR'dan gelen <video autoplay muted> bazı tarayıcılarda kendiliğinden başlamaz:
// sessize alıp elle oynatırız. Kapak videosu 8 sn içinde yüklenemezse yerel kopyaya geçilir.
function playAll(): void {
  root.value?.querySelectorAll('video').forEach((video) => {
    video.muted = true
    video.play().catch(() => undefined)
  })
}
function watchHero(): void {
  clearTimeout(heroTimer)
  if (heroFailed.value) return
  heroTimer = setTimeout(() => {
    if ((heroEl.value?.readyState ?? 0) < 2) heroFailed.value = true
  }, 8000)
}

onMounted(() => {
  updateBp()
  window.addEventListener('resize', updateBp)
  nextTick(() => {
    playAll()
    watchHero()
  })
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', updateBp)
  clearTimeout(heroTimer)
})

const heroFailed = ref(false)
const heroSrc = computed(() => {
  if (heroFailed.value) return props.guide.hero.fallback
  const hero = props.guide.hero
  return bp.value === 'd' ? hero.video : bp.value === 't' ? hero.videoTablet : hero.videoMobile
})
const cardVideo = (card: GiftCard): string =>
  (bp.value === 'd' ? card.video : bp.value === 't' ? card.videoTablet : card.videoMobile) ?? card.video ?? ''

watch(heroSrc, () => nextTick(() => {
  playAll()
  watchHero()
}))

// CDN videosu/görseli açılmazsa kartta o kişinin yerel kombin fotoğrafı gösterilir
const lookImage = (card: GiftCard): string =>
  props.guide.looks.find((look) => card.to.endsWith(`/${look.slug}`))?.image ?? ''

const failed = ref<Record<string, boolean>>({})
const hide = (key: string): void => {
  failed.value = { ...failed.value, [key]: true }
}

function scrollTo(id: string): void {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

const open = ref<Record<string, boolean>>({})
const toggle = (key: string): void => {
  open.value = { ...open.value, [key]: !open.value[key] }
}

const accordions = computed(() => [
  { id: 'discover', title: 'Daha Fazlasını Keşfet', items: props.guide.discover },
  { id: 'faq', title: 'SSS', items: props.guide.faq }
])
</script>

<template>
  <div ref="root" class="gift">
    <!-- KAPAK VİDEOSU -->
    <section class="gift-hero" aria-label="Yılbaşı hediye rehberi">
      <video
        ref="heroEl"
        :key="heroSrc"
        class="gift-hero__video"
        :src="heroSrc"
        autoplay
        muted
        loop
        playsinline
        preload="auto"
        aria-hidden="true"
        @error="heroFailed = true"
        @loadeddata="playAll"
      ></video>
      <h1 class="gift-hero__title">
        <a href="#lpg-intro" @click.prevent="scrollTo('lpg-intro')">Yılbaşı hediye rehberi</a>
      </h1>
      <a class="gift-hero__scroll" href="#lpg-intro" @click.prevent="scrollTo('lpg-intro')">
        <span>İlham almak için kaydır</span>
        <svg class="gift-hero__arrow" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 4v15M6 13l6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.6" />
        </svg>
      </a>
    </section>

    <!-- GİRİŞ: iki polaroid + metin -->
    <section id="lpg-intro" class="gift-intro" aria-label="Hediye rehberi">
      <div class="gift-intro__grid">
        <img class="gift-intro__photo gift-intro__photo--left" :src="guide.intro.left.image" :alt="guide.intro.left.alt" width="1044" height="1333" />
        <div class="gift-intro__text">
          <p v-for="(paragraph, index) in guide.intro.paragraphs" :key="index">{{ paragraph }}</p>
        </div>
        <img class="gift-intro__photo gift-intro__photo--right" :src="guide.intro.right.image" :alt="guide.intro.right.alt" width="1044" height="1333" />
      </div>
    </section>

    <!-- AİLEMİZLE TANIŞ -->
    <section class="gift-meet" aria-label="Ailemizle tanış">
      <div class="gift-meet__grid">
        <div class="gift-meet__text">
          <h2 class="gift-meet__title">Ailemizle tanış</h2>
          <ul class="gift-meet__list">
            <li v-for="family in guide.families" :key="family.id">
              <a :href="`#${family.id}`" class="gift-link" @click.prevent="scrollTo(family.id)">{{ family.title }}</a>
            </li>
          </ul>
        </div>
        <a v-if="!failed.meet" class="gift-meet__media" href="#aile-1" tabindex="-1" aria-hidden="true" @click.prevent="scrollTo('aile-1')">
          <picture>
            <source media="(min-width: 1024px)" :srcset="guide.meet.image" />
            <img :src="guide.meet.imageMobile" :alt="guide.meet.alt" loading="lazy" @error="hide('meet')" />
          </picture>
        </a>
      </div>
    </section>

    <!-- AİLELER -->
    <section
      v-for="family in guide.families"
      :id="family.id"
      :key="family.id"
      class="gift-family"
      :class="`gift-family--${family.side}`"
      :aria-label="family.title"
    >
      <div class="gift-family__media">
        <picture v-if="!failed[family.id]">
          <source media="(min-width: 768px)" :srcset="family.image" />
          <img :src="family.imageMobile" :alt="family.title" loading="lazy" @error="hide(family.id)" />
        </picture>
      </div>
      <div class="gift-family__cards">
        <article v-for="card in family.cards" :key="card.n" class="gift-card" :class="`gift-card--${card.size}`">
          <NuxtLink :to="card.to" class="gift-card__media" tabindex="-1">
            <video
              v-if="card.video && !failed[`c${card.n}`]"
              :key="cardVideo(card)"
              :src="cardVideo(card)"
              :poster="lookImage(card) || undefined"
              autoplay
              muted
              loop
              playsinline
              preload="metadata"
              aria-hidden="true"
              @error="hide(`c${card.n}`)"
            ></video>
            <picture v-else-if="card.image && !failed[`c${card.n}`]">
              <source media="(min-width: 768px)" :srcset="card.image" />
              <img :src="card.imageMobile ?? card.image" :alt="card.title" loading="lazy" @error="hide(`c${card.n}`)" />
            </picture>
            <img v-else-if="lookImage(card)" class="gift-card__fallback" :src="lookImage(card)" :alt="card.title" loading="lazy" />
          </NuxtLink>
          <div class="gift-card__body">
            <h3 class="gift-card__title"><NuxtLink :to="card.to">{{ card.title }}</NuxtLink></h3>
            <NuxtLink :to="card.to" class="gift-link gift-card__cta">Hediye önerileri</NuxtLink>
          </div>
        </article>
      </div>
    </section>

    <!-- DAHA FAZLASINI KEŞFET + SSS -->
    <section v-for="acc in accordions" :key="acc.id" class="gift-acc" :aria-label="acc.title">
      <h2 class="gift-acc__title">{{ acc.title }}</h2>
      <div class="gift-acc__list">
        <div v-for="(item, index) in acc.items" :key="index" class="gift-acc__item">
          <h3 class="gift-acc__head">
            <button type="button" class="gift-acc__btn" :aria-expanded="Boolean(open[acc.id + index])" @click="toggle(acc.id + index)">
              <span>{{ item.question }}</span>
              <i class="gift-acc__ico" :class="{ 'is-open': open[acc.id + index] }" aria-hidden="true"></i>
            </button>
          </h3>
          <div v-show="open[acc.id + index]" class="gift-acc__panel">
            <p>
              <template v-for="(part, k) in item.answer" :key="k">
                <NuxtLink v-if="part.to" :to="part.to">{{ part.text }}</NuxtLink>
                <template v-else>{{ part.text }}</template>
              </template>
            </p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>

/* Ölçüler orijinal vans.com.tr/hediye-rehberi sayfasından (1920px genişlikte, CSS piksel) alınmıştır. */
.gift-hero__title a,
.gift-meet__title,
.gift-card__title,
.gift-acc__title { font-family: 'Barlow Condensed', 'Arial Narrow', Arial, sans-serif; }
.gift {
  background: var(--c-bg);
  color: var(--c-text);
}

/* HERO: ekran yüksekliği − üst bar (64px); video yüklenene kadar koyu kırmızı zemin */
.gift-hero {
  position: relative;
  height: calc(100vh - 64px);
  min-height: 480px;
  overflow: hidden;
  background: #a21d30;
}
.gift-hero__video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.gift-hero__title {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0;
  pointer-events: none;
}
.gift-hero__title a {
  pointer-events: auto;
  color: #f3f3f3;
  text-decoration: none;
  font-size: 72px;
  font-weight: 500;
  line-height: 1;
}
.gift-hero__scroll {
  position: absolute;
  left: 50%;
  bottom: 24px;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: #f3f3f3;
  text-decoration: none;
  font-size: 16px;
  font-weight: 400;
  line-height: 20px;
}
.gift-hero__scroll:hover span { text-decoration: underline; }
.gift-hero__arrow {
  width: 16px;
  height: 16px;
  animation: gift-bounce 1.6s ease-in-out infinite;
}
@keyframes gift-bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(6px); }
}
@media (prefers-reduced-motion: reduce) {
  .gift-hero__arrow { animation: none; }
}

/* GİRİŞ: üç eşit sütun, fotoğraflar sütunu tam doldurur, ortada 464px metin */
.gift-intro {
  background: #262424;
  color: #f3f3f3;
  scroll-margin-top: 64px;
  padding: 24px 0;
}
.gift-intro__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  align-items: center;
}
.gift-intro__photo {
  display: block;
  width: 100%;
  height: auto;
}
.gift-intro__text {
  padding: 0 24px;
  max-width: 512px;
  margin: 0 auto;
  text-align: center;
  font-size: 20px;
  font-weight: 500;
  line-height: 25.6px;
}
.gift-intro__text p { margin: 0 0 24px; }
.gift-intro__text p:last-child { margin-bottom: 0; }

/* TANIŞ */
.gift-meet { padding: 40px 40px 40px 24px; }
.gift-meet__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 37.2%;
  align-items: center;
}
.gift-meet__text { padding-left: 24px; }
.gift-meet__title {
  margin: 0 0 24px;
  color: var(--c-sale);
  font-size: 40px;
  font-weight: 500;
  line-height: 40px;
}
.gift-meet__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 12px;
  font-size: 24px;
  font-weight: 500;
  line-height: 30.72px;
}
.gift-meet__list a { color: var(--c-text); text-decoration: none; }
.gift-meet__list a:hover { text-decoration: underline; text-underline-offset: 4px; }
.gift-meet__media { display: block; width: 100%; }
.gift-meet__media img { display: block; width: 100%; height: auto; }

.gift-link {
  color: inherit;
  text-decoration: underline;
  text-underline-offset: 4px;
}
.gift-link:hover { text-decoration-thickness: 2px; }

/* AİLELER: yarısı yapışkan büyük fotoğraf, yarısı basamaklı kartlar (dar sütun: kısa, geniş sütun: uzun) */
.gift-family {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  margin-bottom: 4px;
  background: var(--c-bg);
  scroll-margin-top: 64px;
}
.gift-family--right .gift-family__media { order: 2; }
.gift-family__media { position: relative; }
.gift-family__media picture,
.gift-family__media img {
  display: block;
  position: sticky;
  top: var(--header-offset, var(--header-h));
  transition: top 0.25s ease;
  transition: top 0.3s ease;
  width: 100%;
  height: auto;
  aspect-ratio: 718 / 901;
  object-fit: cover;
}
/* Orijinalde her kart kolonun tamamını kaplar; basamaklı görünüm görsel/videonun içindeki beyaz alandan gelir */
.gift-family__cards {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.gift-card {
  position: relative;
  overflow: hidden;
  background: #fff;
}
.gift-card__media { display: block; }
.gift-card__media video,
.gift-card__media .gift-card__fallback,
.gift-card__media img {
  display: block;
  width: 100%;
  height: auto;
  object-fit: cover;
}
.gift-card--tall .gift-card__media video,
.gift-card--tall .gift-card__media img { aspect-ratio: 718 / 594; }
.gift-card--short .gift-card__media video,
.gift-card--short .gift-card__media img { aspect-ratio: 718 / 420; }
.gift-card__body {
  position: absolute;
  color: #fff;
  pointer-events: none;
}
.gift-card__body { right: 0; bottom: 73px; display: flex; flex-direction: column; gap: 8px; padding: 0 16px; }
.gift-card--short .gift-card__body { left: 0; }
.gift-card--tall .gift-card__body { left: 44.4%; }
.gift-card__body a { pointer-events: auto; }
.gift-card__title { margin: 0; font-size: 16px; font-weight: 500; line-height: 16px; }
.gift-card__title a { color: #f3f3f3; text-decoration: none; }
.gift-card__cta {
  align-self: flex-start;
  color: #f3f3f3;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.28;
  text-decoration: underline;
  text-underline-offset: 6px;
}
.gift-card__cta:hover { text-decoration: none; }

/* AKORDEONLAR: en fazla 1440px, ortalı */
.gift-acc {
  max-width: 1440px;
  box-sizing: border-box;
  margin: 0 auto;
  padding: 64px 24px 40px;
  background: var(--c-bg);
}
.gift-acc + .gift-acc { padding-top: 0; }
.gift-acc__title {
  margin: 0;
  padding-bottom: 16px;
  font-size: 32px;
  font-weight: 500;
  line-height: 32px;
  color: var(--c-text);
}
.gift-acc__item { border-bottom: 1px solid var(--c-line); }
.gift-acc__head { margin: 0; font-size: inherit; }
.gift-acc__btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 0;
  background: none;
  border: 0;
  color: var(--c-text);
  font: inherit;
  font-size: 16px;
  font-weight: 400;
  line-height: 20.48px;
  text-align: left;
  cursor: pointer;
}
.gift-acc__ico {
  position: relative;
  flex: none;
  width: 16px;
  height: 16px;
}
.gift-acc__ico::before,
.gift-acc__ico::after {
  content: '';
  position: absolute;
  left: 0;
  top: 7px;
  width: 16px;
  height: 1.5px;
  background: currentColor;
  transition: transform 0.2s ease;
}
.gift-acc__ico::after { transform: rotate(90deg); }
.gift-acc__ico.is-open::after { transform: rotate(0deg); }
.gift-acc__panel p {
  margin: 0;
  padding-bottom: 16px;
  font-size: 16px;
  line-height: 24px;
  color: var(--c-text);
}
.gift-acc__panel a { color: inherit; text-decoration: underline; text-underline-offset: 3px; }
.gift-acc__panel a:hover { text-decoration: none; }

/* MOBİL */
@media (max-width: 1023px) {
  .gift-intro { padding: 24px 0; }
  .gift-intro__grid { grid-template-columns: 1fr 1fr; gap: 24px; }
  .gift-intro__text { grid-column: 1 / -1; order: -1; }
  .gift-meet { padding: 50px 20px; }
  .gift-meet__grid { grid-template-columns: 1fr; }
  .gift-acc { padding: 40px 20px 0; }
  .gift-acc__title { font-size: 24px; line-height: 28px; }
}
@media (max-width: 767px) {
  .gift-family { grid-template-columns: 1fr; }
  .gift-family--right .gift-family__media { order: 0; }
  .gift-family__media picture,
  .gift-family__media img { position: static; aspect-ratio: 1080 / 1355; }
  .gift-card { background: #222; }
  .gift-card__media video,
  .gift-card__media img,
  .gift-card--tall .gift-card__media video,
  .gift-card--tall .gift-card__media img,
  .gift-card--short .gift-card__media video,
  .gift-card--short .gift-card__media img { aspect-ratio: 1080 / 1355; }
  .gift-card--short .gift-card__body,
  .gift-card--tall .gift-card__body {
    left: 0; right: 0; bottom: 0;
    padding: 40px 16px 18px;
    background: linear-gradient(transparent, rgba(0, 0, 0, 0.55));
  }
  .gift-card__title { font-size: 1.5rem; }
}
</style>
