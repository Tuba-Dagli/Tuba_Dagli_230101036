<script setup lang="ts">
import type { Shop } from '~/types'

const props = defineProps<{ shops: Shop[] }>()
const STORE_COUNTRIES = ['Türkiye']

// Organism: Menü › "Bir mağaza bulun" (mağazalar API'den gelir).
// Orijinal Vans "Yakınındaki Mağazaları Bul" düzeni: solda arama ve mağaza kartları, sağda koyu harita.
// Dış harita servisi kullanılmaz: harita, Türkiye'nin sade bir çizimi üzerinde mağaza işaretleridir.

// Harita izdüşümü: boylam 25–45, enlem 34.5–42.5 → 1000×560 görünüm (Kıbrıs dahil)
const W = 1000
const H = 560
const project = (lng: number, lat: number): [number, number] => [((lng - 25) / 20) * W, ((42.5 - lat) / 8) * H]
const toPoints = (coords: Array<[number, number]>): string => coords.map(([lng, lat]) => project(lng, lat).join(',')).join(' ')

// Türkiye'nin kabaca sınırları (sade çizim)
const THRACE = toPoints([
  [26.05, 40.75], [26.0, 41.7], [27.0, 42.05], [28.0, 41.98], [29.05, 41.22], [28.6, 41.02], [27.5, 40.97], [26.7, 40.45]
])
const ANATOLIA = toPoints([
  [29.08, 41.2], [30.5, 41.15], [31.4, 41.25], [32.5, 41.8], [33.5, 42.0], [35.0, 42.05], [35.5, 41.65], [36.5, 41.3],
  [38.0, 40.95], [39.7, 41.0], [41.5, 41.5], [42.8, 41.55], [43.5, 41.05], [43.6, 40.1], [44.8, 39.7], [44.2, 38.3],
  [44.4, 37.15], [42.4, 37.1], [40.0, 36.85], [38.0, 36.85], [36.7, 36.85], [36.15, 35.85], [35.9, 36.85], [34.6, 36.8],
  [33.6, 36.2], [32.3, 36.6], [30.6, 36.8], [30.4, 36.25], [29.4, 36.25], [28.1, 36.7], [27.3, 37.0], [27.0, 37.8],
  [26.35, 38.25], [26.9, 38.8], [26.6, 39.4], [26.15, 39.95], [26.6, 40.35], [27.5, 40.35], [28.8, 40.4], [29.9, 40.75]
])
const CYPRUS = toPoints([
  [32.27, 35.1], [32.9, 35.4], [33.6, 35.35], [34.6, 35.7], [33.95, 35.05], [33.9, 34.95], [33.0, 34.6], [32.4, 34.75]
])
const BLACK_SEA = toPoints([
  [27.8, 42.5], [41.8, 42.5], [41.6, 41.6], [39.7, 41.1], [38.0, 41.05], [36.5, 41.4], [35.5, 41.75], [35.0, 42.15],
  [33.5, 42.1], [32.5, 41.9], [31.4, 41.35], [30.5, 41.25], [29.1, 41.3], [28.05, 42.05]
])

const query = ref('')
const searched = ref('')
const country = ref(STORE_COUNTRIES[0] ?? 'Türkiye')
const showFilters = ref(false)
const onlyOpen = ref(false)
const selectedId = ref<string | null>(null)
const zoom = ref(1)

// Mağaza saatleri: kapanış saatine göre şu an açık mı (açılış 10:00 kabul edilir)
// Kapanış saati: haftanın bugünkü günü
const closesOf = (store: Shop): string => store.hours[(new Date().getDay() + 6) % 7]?.close ?? store.hours[0]?.close ?? '22:00'

function isOpenNow(store: Shop): boolean {
  const now = new Date()
  const minutes = now.getHours() * 60 + now.getMinutes()
  const [h = 22, m = 0] = closesOf(store).split(':').map(Number)
  return minutes >= 600 && minutes < h * 60 + m
}

const normalize = (text: string): string => String(text).toLocaleLowerCase('tr')

const results = computed(() =>
  props.shops.filter((store) => {
    if (country.value !== 'Türkiye') return false
    if (onlyOpen.value && !isOpenNow(store)) return false
    const words = normalize(searched.value).split(/\s+/).filter(Boolean)
    const text = normalize(`${store.name} ${store.address} ${store.city}`)
    return words.every((word) => text.includes(word))
  })
)

function search(): void {
  searched.value = query.value.trim()
  selectedId.value = null
}

// Kart veya işaret seçilince harita mağazaya yakınlaşır
const selected = computed(() => props.shops.find((store) => store.slug === selectedId.value) ?? null)

function focusStore(store: Shop): void {
  selectedId.value = store.slug
  zoom.value = 6
}

function zoomIn(): void {
  zoom.value = Math.min(zoom.value * 1.6, 12)
}

function zoomOut(): void {
  zoom.value = Math.max(zoom.value / 1.6, 1)
  if (zoom.value === 1) selectedId.value = null
}

function recenter(): void {
  zoom.value = 1
  selectedId.value = null
}

// Harita merkezi: seçili mağaza ya da sonuçların ortası
const center = computed(() => {
  const list = selected.value ? [selected.value] : results.value
  if (!list.length || zoom.value === 1) return [W / 2, H / 2] as const
  const pts = list.map((store) => project(store.lng, store.lat))
  return [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length] as const
})

const viewBox = computed(() => {
  const w = W / zoom.value
  const h = H / zoom.value
  const [cx, cy] = center.value
  const x = Math.min(Math.max(cx - w / 2, 0), W - w)
  const y = Math.min(Math.max(cy - h / 2, 0), H - h)
  return `${x} ${y} ${w} ${h}`
})

const markerOf = (store: Shop): [number, number] => project(store.lng, store.lat)
const markerScale = computed(() => 1 / zoom.value)

const LABELS = [
  { text: 'Karadeniz', at: project(34.5, 43.3 - 1.2), small: true },
  { text: 'Bulgaristan', at: project(25.6, 42.3) },
  { text: 'Gürcistan', at: project(43.0, 42.2) },
  { text: 'Türkiye', at: project(35.0, 39.0) },
  { text: 'Suriye', at: project(38.5, 36.0) }
]
</script>

<template>
  <div class="stores">
    <!-- Sol panel -->
    <section class="stores__panel" aria-labelledby="stores-title">
      <div class="stores__head">
        <h1 id="stores-title" class="stores__title">Yakınındaki Mağazaları Bul</h1>

        <form class="stores__form" @submit.prevent="search">
          <label class="stores__label" for="stores-query">ADRES, ŞEHİR VEYA POSTA KODU GİRİN</label>
          <input
            id="stores-query"
            v-model="query"
            type="search"
            class="stores__input"
            placeholder="Adres, şehir veya posta kodu girin"
            autocomplete="off"
          />

          <label class="stores__label" for="stores-country">ÜLKE SEÇİN</label>
          <div class="stores__row">
            <div class="stores__select-wrap">
              <select id="stores-country" v-model="country" class="stores__select">
                <option v-for="item in STORE_COUNTRIES" :key="item" :value="item">{{ item }}</option>
              </select>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5" /></svg>
            </div>
            <button type="submit" class="stores__search-btn">Ara</button>
          </div>
        </form>

        <div class="stores__meta">
          <p class="stores__count" role="status">{{ results.length }} MAĞAZA BULUNDU</p>
          <button type="button" class="stores__filter-btn" :aria-expanded="showFilters" @click="showFilters = !showFilters">
            Filtreler
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M7 12h10M10 17h4" /></svg>
          </button>
        </div>

        <div v-show="showFilters" class="stores__filters">
          <label class="stores__check">
            <input v-model="onlyOpen" type="checkbox" />
            <span>Yalnızca şu an açık mağazalar</span>
          </label>
        </div>
      </div>

      <ul class="stores__list">
        <li v-for="store in results" :key="store.slug">
          <article class="stores__card" :class="{ 'is-selected': store.slug === selectedId }">
            <h2 class="stores__name">{{ store.name }}</h2>
            <p class="stores__address">{{ store.address }}</p>
            <p class="stores__email">{{ store.email }}</p>
            <p class="stores__hours">
              <span class="stores__dot" :class="{ 'is-closed': !isOpenNow(store) }" aria-hidden="true"></span>
              <template v-if="isOpenNow(store)">Şu saate kadar açık <strong>{{ closesOf(store) }}</strong></template>
              <template v-else>Şu an kapalı</template>
            </p>
            <div class="stores__actions">
              <button type="button" class="stores__route" @click="focusStore(store)">Yol Tarifi</button>
              <NuxtLink :to="`/magazalar/${store.slug}`" class="stores__page-btn">Mağaza Sayfası</NuxtLink>
            </div>
          </article>
        </li>
        <li v-if="!results.length" class="stores__empty">Aramanıza uygun mağaza bulunamadı.</li>
      </ul>
    </section>

    <!-- Harita -->
    <section class="stores__map" aria-label="Mağaza haritası">
      <svg class="stores__svg" :viewBox="viewBox" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Türkiye haritasında mağazalar">
        <rect x="0" y="0" :width="W" :height="H" fill="#2a2a2a" />
        <polygon :points="BLACK_SEA" fill="#000" />
        <polygon :points="ANATOLIA" fill="#333" stroke="#444" stroke-width="1" vector-effect="non-scaling-stroke" />
        <polygon :points="THRACE" fill="#333" stroke="#444" stroke-width="1" vector-effect="non-scaling-stroke" />
        <polygon :points="CYPRUS" fill="#333" stroke="#444" stroke-width="1" vector-effect="non-scaling-stroke" />
        <text
          v-for="label in LABELS"
          :key="label.text"
          :x="label.at[0]"
          :y="label.at[1]"
          class="stores__map-label"
          :class="{ 'is-small': label.small }"
          :style="{ fontSize: `${(label.small ? 11 : 20) / zoom}px` }"
          text-anchor="middle"
        >{{ label.text }}</text>

        <g
          v-for="store in results"
          :key="store.slug"
          class="stores__marker"
          :class="{ 'is-selected': store.slug === selectedId }"
          :transform="`translate(${markerOf(store)[0]} ${markerOf(store)[1]}) scale(${markerScale})`"
          tabindex="0"
          role="button"
          :aria-label="store.name"
          @click="focusStore(store)"
          @keydown.enter="focusStore(store)"
        >
          <path d="M0 0c-6-9-11-14-11-20a11 11 0 0122 0c0 6-5 11-11 20z" />
          <circle cy="-20" r="4" fill="#fff" />
        </g>
      </svg>

      <p v-if="selected" class="stores__map-card">
        <strong>{{ selected.name }}</strong>
        <span>{{ selected.address }}</span>
      </p>

      <button type="button" class="stores__map-btn stores__map-btn--center" aria-label="Haritayı ortala" @click="recenter">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l3 3h-6zM12 21l-3-3h6zM3 12l3-3v6zM21 12l-3 3V9z" /></svg>
      </button>
      <div class="stores__zoom">
        <button type="button" class="stores__map-btn" aria-label="Yakınlaştır" @click="zoomIn">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
        </button>
        <button type="button" class="stores__map-btn" aria-label="Uzaklaştır" @click="zoomOut">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg>
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>
.stores {
  display: grid;
  grid-template-columns: 380px minmax(0, 1fr);
  height: calc(100vh - 64px);
  min-height: 600px;
  color: var(--c-ink);
  background: var(--c-bg);
}

.stores__panel {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.stores__head {
  padding: 20px 20px 0;
  border-bottom: 1px solid var(--c-line);
}

.stores__title {
  margin: 0 0 16px;
  font-size: 22px;
  font-weight: 700;
  line-height: 26.4px;
  letter-spacing: -0.44px;
}

.stores__label {
  display: block;
  margin-bottom: 6px;
  color: var(--c-muted);
  font-size: 11px;
  line-height: 14px;
  letter-spacing: 0.44px;
}

.stores__input,
.stores__select {
  width: 100%;
  height: 44px;
  padding: 0 12px;
  color: var(--c-ink);
  background: var(--c-bg);
  border: 0.8px solid var(--c-line);
  font: inherit;
  font-size: 14px;
}

.stores__input {
  margin-bottom: 12px;
  font-weight: 300;
}

.stores__input:focus,
.stores__select:focus {
  border-color: var(--c-ink);
  outline: none;
}

.stores__row {
  display: flex;
  gap: 10px;
}

.stores__select-wrap {
  position: relative;
  flex: 1;
}

.stores__select {
  padding: 0 36px 0 12px;
  appearance: none;
  cursor: pointer;
}

.stores__select-wrap svg {
  position: absolute;
  top: 50%;
  right: 12px;
  width: 18px;
  height: 18px;
  fill: none;
  stroke: var(--c-ink);
  stroke-width: 2;
  transform: translateY(-50%);
  pointer-events: none;
}

.stores__search-btn {
  width: 59px;
  height: 44px;
  color: #fff;
  background: var(--c-black);
  border: 0;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.26px;
  cursor: pointer;
}

.stores__search-btn:hover {
  background: var(--c-dark);
}

.stores__meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 0 12px;
}

.stores__count {
  margin: 0;
  color: var(--c-muted);
  font-size: 11px;
  line-height: 14px;
  letter-spacing: 0.66px;
}

.stores__filter-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0;
  color: var(--c-ink);
  background: none;
  border: 0;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.stores__filter-btn svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
}

.stores__filters {
  padding: 0 0 18px;
}

.stores__check {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.stores__list {
  flex: 1;
  min-height: 0;
  margin: 0;
  padding: 12px 12px 20px;
  overflow-y: auto;
  list-style: none;
}

.stores__list li + li {
  margin-top: 12px;
}

.stores__card {
  padding: 18px 16px;
  background: var(--c-surface-2);
}

.stores__card.is-selected {
  box-shadow: inset 0 0 0 2px var(--c-ink);
}

.stores__name {
  margin: 0 0 5px;
  font-size: 18px;
  font-weight: 700;
  line-height: 23px;
}

.stores__address {
  margin: 0 0 8px;
  font-size: 13px;
  line-height: 18.85px;
}

.stores__email {
  margin: 0 0 12px;
  color: var(--c-link);
  font-size: 13px;
  line-height: 16.64px;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.stores__hours {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 14px;
  font-size: 13px;
  line-height: 16.64px;
}

.stores__dot {
  width: 8px;
  height: 8px;
  background: #2e7d32;
  border-radius: 50%;
}

.stores__dot.is-closed {
  background: #a3121a;
}

.stores__actions {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stores__route {
  padding: 0;
  color: var(--c-ink);
  background: none;
  border: 0;
  font: inherit;
  font-size: 13px;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}

.stores__page-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-decoration: none;
  height: 36px;
  padding: 0 18px;
  color: #fff;
  background: var(--c-black);
  border: 0;
  font: inherit;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.stores__page-btn:hover {
  background: var(--c-dark);
}

.stores__empty {
  padding: 20px 10px;
  color: var(--c-muted-2);
}

/* Harita */
.stores__map {
  position: relative;
  overflow: hidden;
  background: #2a2a2a;
}

.stores__svg {
  display: block;
  width: 100%;
  height: 100%;
}

.stores__map-label {
  fill: #9a9a9a;
  font-family: inherit;
  font-weight: 700;
}

.stores__map-label.is-small {
  fill: #666;
  font-weight: 400;
}

.stores__marker {
  fill: #e1251b;
  cursor: pointer;
  outline: none;
}

.stores__marker.is-selected,
.stores__marker:hover,
.stores__marker:focus-visible {
  fill: #fff;
}

.stores__marker.is-selected circle,
.stores__marker:hover circle,
.stores__marker:focus-visible circle {
  fill: #e1251b;
}

.stores__map-card {
  position: absolute;
  top: 20px;
  left: 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-width: 340px;
  margin: 0;
  padding: 14px 16px;
  background: #fff;
  font-size: 0.9rem;
  line-height: 1.4;
}

.stores__map-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 50px;
  height: 50px;
  color: #333;
  background: #fff;
  border: 0;
  cursor: pointer;
}

.stores__map-btn svg {
  width: 24px;
  height: 24px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}

.stores__map-btn--center {
  position: absolute;
  right: 12px;
  bottom: 140px;
  border-radius: 50%;
}

.stores__map-btn--center svg {
  fill: currentColor;
  stroke: none;
}

.stores__zoom {
  position: absolute;
  right: 12px;
  bottom: 20px;
  display: flex;
  flex-direction: column;
  gap: 1px;
  background: var(--c-hover);
}

.stores__search-btn:focus-visible,
.stores__filter-btn:focus-visible,
.stores__route:focus-visible,
.stores__page-btn:focus-visible,
.stores__map-btn:focus-visible {
  outline: 2px solid #111;
  outline-offset: 2px;
}

@media (max-width: 900px) {
  .stores {
    grid-template-columns: 1fr;
    grid-template-rows: auto 420px;
    height: auto;
  }

  .stores__list {
    max-height: 520px;
  }
}
</style>
