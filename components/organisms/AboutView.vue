<script setup lang="ts">
// Organism: Footer › Markamız › Hakkımızda (orijinal Vans "Hakkımızda" düzeni).
// - En üstte ortalı "OFF THE WALL - SINCE 1966. THE STORY OF VANS" satırı.
// - Solda yıl, ortadan itibaren metin ve görseller; açık gri dokulu zemin.
// - Sağda ekrana sabit siyah yıl şeridi: tıklanan yıla kayar; ekrandaki yılın solunda beyaz ▶ çıkar.
// - Görsel dosyası yoksa o görsel gizlenir. Metinler: content/about.json (scripts/veri-aktar.mjs ile üretilir)
import { ABOUT, aboutImg } from '~/content/about'

const { title: ABOUT_TITLE, tagline: ABOUT_TAGLINE, timeline: ABOUT_TIMELINE, railYears: RAIL_YEARS } = ABOUT

const brokenImages = ref<Record<string, boolean>>({})
const activeYear = ref(RAIL_YEARS[0]?.year ?? 0)
// Şerit üst bar (duyuru şeridi + menü) görünürken onun altından başlar; sayfa kaydıkça yukarı uzar
const railTopOffset = ref(0)
const sectionEls: Record<number, HTMLElement> = {}

function setSectionRef(year: number, el: unknown): void {
  if (el instanceof HTMLElement && !sectionEls[year]) sectionEls[year] = el
}

// Tıklanan yıl, kaydırma bitene kadar etkin kalır (arada başka yıla atlamaz)
let clickedYear: number | null = null
let clickTimer: ReturnType<typeof setTimeout> | undefined

function goToYear(year: number): void {
  const target = sectionEls[year]
  if (!target) return
  clickedYear = year
  activeYear.value = year
  clearTimeout(clickTimer)
  clickTimer = setTimeout(() => {
    clickedYear = null
  }, 900)
  const top = target.getBoundingClientRect().top + window.scrollY - 90
  window.scrollTo({ top, behavior: 'smooth' })
}

// Etkin yıl: üst kenara (tıklanınca kaydırılan yere) ulaşmış son şerit yılı.
// Sayfanın sonuna gelinince son yıl etkin olur (son bölümler üste kadar kaydırılamaz).
function updateActive(): void {
  const line = 140
  let current = RAIL_YEARS[0]?.year ?? 0
  for (const { year } of RAIL_YEARS) {
    const el = sectionEls[year]
    if (el && el.getBoundingClientRect().top <= line) current = year
  }
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4
  activeYear.value = clickedYear ?? (atBottom ? (RAIL_YEARS[RAIL_YEARS.length - 1]?.year ?? current) : current)
  const header = document.querySelector('.header')
  railTopOffset.value = Math.max(0, header ? header.getBoundingClientRect().bottom : 0)
}

onMounted(() => {
  window.addEventListener('scroll', updateActive, { passive: true })
  window.addEventListener('resize', updateActive)
  updateActive()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateActive)
  window.removeEventListener('resize', updateActive)
  clearTimeout(clickTimer)
})

const visible = (file: string | undefined): boolean => Boolean(file) && !brokenImages.value[file ?? '']
const hide = (file: string | undefined): void => {
  if (file) brokenImages.value = { ...brokenImages.value, [file]: true }
}
</script>

<template>
  <div class="about theme-light" aria-labelledby="about-title">
    <h1 id="about-title" class="about__title">{{ ABOUT_TITLE }}</h1>
    <p class="about__tagline">{{ ABOUT_TAGLINE }}</p>

    <ol class="about__timeline">
      <li
        v-for="entry in ABOUT_TIMELINE"
        :key="`${entry.year}-${entry.label ?? ''}`"
        :ref="(el) => setSectionRef(entry.year, el)"
        class="about__entry"
      >
        <p class="about__year">{{ entry.label ?? entry.year }}</p>

        <div class="about__content">
          <template v-for="(block, index) in entry.blocks" :key="index">
            <!-- Solda küçük görsel, sağında metin -->
            <div v-if="block.image && block.text" class="about__side" :class="{ 'no-image': !visible(block.image) }">
              <img
                v-if="visible(block.image)"
                class="about__side-img"
                :src="aboutImg(block.image ?? '')"
                alt=""
                loading="lazy"
                @error="hide(block.image)"
              />
              <p class="about__text">{{ block.text }}</p>
            </div>

            <!-- Ortalı büyük görsel (wide: logo gibi geniş görseller) -->
            <img
              v-else-if="block.image && visible(block.image)"
              class="about__img"
              :class="{ 'about__img--wide': block.wide }"
              :src="aboutImg(block.image ?? '')"
              :alt="block.wide ? 'Vans Off The Wall' : ''"
              loading="lazy"
              @error="hide(block.image)"
            />

            <!-- Yan yana görseller -->
            <div v-else-if="block.images" class="about__pair">
              <template v-for="file in block.images" :key="file">
                <img
                  v-if="visible(file)"
                  class="about__pair-img"
                  :src="aboutImg(file)"
                  alt=""
                  loading="lazy"
                  @error="hide(file)"
                />
              </template>
            </div>

            <p v-else-if="block.text" class="about__text" :class="{ 'about__text--center': block.center }">
              {{ block.text }}
            </p>
          </template>
        </div>
      </li>
    </ol>

    <!-- Sağdaki sabit yıl şeridi -->
    <nav class="about__rail" aria-label="Yıllar" :style="{ top: `${railTopOffset}px` }">
      <button
        v-for="item in RAIL_YEARS"
        :key="item.year"
        type="button"
        class="about__rail-year"
        :class="{ 'is-active': item.year === activeYear }"
        :style="{ top: `${item.top}%` }"
        :aria-current="item.year === activeYear ? 'true' : undefined"
        @click="goToYear(item.year)"
      >
        {{ item.year }}
      </button>
    </nav>
  </div>
</template>

<style scoped>
.about {
  --rail-width: 74px;
  position: relative;
  padding: 0 var(--rail-width) 48px 0;
  color: #1a1a1a;
  /* Açık gri, hafif dokulu zemin */
  background-color: #ebebeb;
  background-image:
    radial-gradient(rgba(0, 0, 0, 0.05) 1px, transparent 1.2px),
    radial-gradient(rgba(255, 255, 255, 0.55) 1px, transparent 1.2px);
  background-size: 7px 7px, 11px 11px;
  background-position: 0 0, 3px 4px;
}

.about__title {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

.about__tagline {
  margin: 0;
  padding: 4.8px 0;
  font-size: 13.4px;
  letter-spacing: 0.02em;
  text-align: center;
  background: rgba(255, 255, 255, 0.55);
}

.about__timeline {
  margin: 0;
  padding: 8px 0 0;
  list-style: none;
}

/* Solda yıl (sol yarının ortası), sağ yarıda içerik */
.about__entry {
  display: grid;
  grid-template-columns: 50% 50%;
  align-items: start;
  padding: 4.8px 0 8px;
}

.about__year {
  margin: 0;
  padding: 2px 0 0;
  font-size: 16px;
  text-align: center;
}

.about__content {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  padding-right: 12.8px;
}

.about__text {
  margin: 0;
  font-size: 16px;
  line-height: 1.45;
}

.about__text--center {
  text-align: center;
}

/* Ortalı büyük görsel */
.about__img {
  display: block;
  width: 88%;
  max-width: 640px;
  margin: 0 auto;
}

/* Logo: içeriğin solundan taşarak geniş durur; beyaz zemini dokulu arka plana karışır */
.about__img--wide {
  width: 120%;
  max-width: none;
  margin: 0 0 0 -40%;
  mix-blend-mode: multiply;
}

/* Yan yana görseller */
.about__pair {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4.8px;
}

.about__pair:empty {
  display: none;
}

.about__pair-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Solda görsel, sağında metin */
.about__side {
  display: grid;
  grid-template-columns: minmax(0, 38%) minmax(0, 1fr);
  gap: 4.8px 3.2px;
  align-items: start;
}

.about__side.no-image {
  grid-template-columns: minmax(0, 1fr);
}

.about__side-img {
  display: block;
  width: 100%;
}

/* Sağda ekrana sabit siyah yıl şeridi */
.about__rail {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  z-index: 15;
  width: var(--rail-width);
  background: #000;
}

.about__rail-year {
  position: absolute;
  left: 0;
  right: 0;
  padding: 2.4px 0;
  color: #fff;
  background: none;
  border: 0;
  font: inherit;
  font-size: 10.2px;
  font-weight: 700;
  text-align: center;
  cursor: pointer;
}

.about__rail-year:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

.about__rail-year.is-active {
  font-weight: 800;
}

/* Etkin yılın solunda beyaz ▶ */
.about__rail-year.is-active::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  border-top: 8px solid transparent;
  border-bottom: 8px solid transparent;
  border-left: 12px solid #fff;
  transform: translateY(-50%);
}

.about__rail-year:focus-visible {
  outline: 2px solid #fff;
  outline-offset: -2px;
}

@media (max-width: 800px) {
  .about {
    --rail-width: 52px;
  }

  .about__entry {
    grid-template-columns: 51.2px minmax(0, 1fr);
    padding-right: 8px;
  }

  .about__img,
  .about__img--wide {
    width: 100%;
    margin: 0;
  }

  .about__side {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
