<script setup lang="ts">
// Organism: hediye önerisi sayfası (orijinal vans.com.tr/hediye-rehberi/N düzeni).
// Solda büyük başlık + metin, sağda görünüm fotoğrafı ve üzerinde + noktaları. + noktası ürün kartını açar
// (görsel, ad, fiyat; nokta × olur), karta tıklayınca ürün sayfası açılır. Altta kırmızı ok simgeli başlık
// ve yatay kaydırmalı ürün şeridi (ortak ürün kartları).
import type { GiftHotspot, GiftLook, Product } from '~/types'

const props = defineProps<{ look: GiftLook }>()

const ui = useUiStore()
const { isFavorite, toggleFavorite } = useFavorites()

type Spot = GiftHotspot & { product: Product }
const hotspots = computed(() => props.look.hotspots.filter((spot): spot is Spot => Boolean(spot.product)))
const shelf = computed(() => props.look.shelf ?? [])

// Kart yerleşimi orijinaldeki gibi: +'nın 12px solundan başlar; fotoğrafın sağına sığmıyorsa +'nın soluna açılır
const media = ref<HTMLElement | null>(null)
const mediaW = ref(955)
const CARD_W = 256
function popLeft(spot: Spot): string {
  const x = (spot.x / 100) * mediaW.value
  const width = Math.min(CARD_W, mediaW.value - 20)
  const left = x - 12 + width <= mediaW.value ? x - 12 : x + 12 - width
  return `${Math.max(0, Math.min(left, mediaW.value - width))}px`
}

const active = ref<number | null>(null)
const toggleSpot = (index: number): void => {
  active.value = active.value === index ? null : index
}
watch(
  () => props.look.slug,
  () => {
    active.value = null
  }
)

const priceOf = (product: Product): string => formatPrice(product.price)
const oldPriceOf = (product: Product): string => (product.oldPrice ? formatPrice(product.oldPrice) : '')

// Şerit okları
const track = ref<HTMLElement | null>(null)
const canPrev = ref(false)
const canNext = ref(false)
function updateArrows(): void {
  const el = track.value
  if (!el) return
  canPrev.value = el.scrollLeft > 2
  canNext.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 2
}
const page = (direction: 1 | -1): void => {
  track.value?.scrollBy({ left: direction * track.value.clientWidth * 0.9, behavior: 'smooth' })
}

let resizeObserver: ResizeObserver | undefined
onMounted(() => {
  updateArrows()
  resizeObserver = new ResizeObserver(() => {
    updateArrows()
    if (media.value) mediaW.value = media.value.clientWidth
  })
  if (track.value) resizeObserver.observe(track.value)
  if (media.value) {
    resizeObserver.observe(media.value)
    mediaW.value = media.value.clientWidth
  }
})
onBeforeUnmount(() => resizeObserver?.disconnect())

const scrollToShelf = (): void => document.getElementById('look-shelf')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
</script>

<template>
  <div class="look">
    <section class="look__top">
      <div class="look__text">
        <h1 class="look__title">{{ look.title }}</h1>
        <p class="look__desc">{{ look.text }}</p>
      </div>

      <div ref="media" class="look__media">
        <img class="look__img" :src="look.image" :alt="look.title" width="1859" height="1880" />
        <NuxtLink to="/hediye-rehberi" class="look__close" aria-label="Hediye rehberine dön">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </NuxtLink>

        <template v-for="(spot, index) in hotspots" :key="spot.productId">
          <button
            type="button"
            class="look__spot"
            :class="{ 'is-open': active === index }"
            :style="{ left: `${spot.x}%`, top: `${spot.y}%` }"
            :aria-label="active === index ? 'Ürünü kapat' : spot.product.name"
            :aria-expanded="active === index"
            @click="toggleSpot(index)"
          >
            <svg v-if="active === index" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 8l8 8M16 8l-8 8" /></svg>
            <svg v-else viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7v10M7 12h10" /></svg>
          </button>
          <NuxtLink
            v-if="active === index"
            class="look__pop"
            :class="spot.y > 50 ? 'look__pop--up' : 'look__pop--down'"
            :style="{ left: popLeft(spot), top: `${spot.y}%` }"
            :to="`/urun/${spot.product.slug}`"
          >
            <span class="look__pop-img"><img :src="spot.product.images[0]" :alt="spot.product.name" /></span>
            <span class="look__pop-body">
              <span class="look__pop-name">{{ spot.product.name }}</span>
              <span class="look__pop-price">
                <s v-if="oldPriceOf(spot.product)">{{ oldPriceOf(spot.product) }}</s>
                <span :class="{ 'is-sale': oldPriceOf(spot.product) }">{{ priceOf(spot.product) }}</span>
              </span>
            </span>
          </NuxtLink>
        </template>
      </div>
    </section>

    <section id="look-shelf" class="look-shelf" :aria-label="look.shelfTitle">
      <h2 class="look-shelf__title">
        <button type="button" class="look-shelf__badge" aria-label="Ürünlere kaydır" @click="scrollToShelf">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M7 13l5 5 5-5" /></svg>
        </button>
        {{ look.shelfTitle }}
      </h2>
      <div class="look-shelf__wrap">
        <div ref="track" class="look-shelf__track" @scroll.passive="updateArrows">
          <div v-for="product in shelf" :key="product.id" class="look-shelf__item">
            <ProductCard
              :product="product"
              :favorite="isFavorite(product.id)"
              @toggle-favorite="toggleFavorite(product.id, product.name)"
              @quick-view="ui.openQuickView(product.id)"
            />
          </div>
        </div>
        <button v-if="canPrev" type="button" class="look-shelf__arrow look-shelf__arrow--prev" aria-label="Önceki ürünler" @click="page(-1)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
        <button v-if="canNext" type="button" class="look-shelf__arrow look-shelf__arrow--next" aria-label="Sonraki ürünler" @click="page(1)">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
      </div>
    </section>
  </div>
</template>

<style scoped>

/* Ölçüler orijinal vans.com.tr/hediye-rehberi/N sayfasından (1920px genişlikte, CSS piksel) */
.look { background: var(--c-bg); color: var(--c-text); }

.look__top {
  display: grid;
  grid-template-columns: 1fr 1fr;
  align-items: center;
}
.look__text { padding: 24px; }
.look__title {
  margin: 0 0 16px;
  font-family: 'Barlow Condensed', 'Arial Narrow', Arial, sans-serif;
  font-size: 80px;
  font-weight: 500;
  line-height: 72px;
}
.look__desc { margin: 0; max-width: 576px; font-size: 16px; line-height: 24px; }

.look__media { position: relative; }
.look__img { display: block; width: 100%; height: auto; }

.look__close {
  position: absolute;
  top: 16px;
  right: 16px;
  z-index: 3;
  width: 44px;
  height: 44px;
  display: grid;
  place-items: center;
  background: #262424;
  border: 1.5px solid #fff;
  color: #fff;
  cursor: pointer;
}
.look__close svg { width: 22px; height: 22px; stroke: currentColor; stroke-width: 2.2; fill: none; }

.look__spot {
  position: absolute;
  z-index: 2;
  width: 24px;
  height: 24px;
  margin: -12px 0 0 -12px;
  padding: 0;
  display: grid;
  place-items: center;
  border-radius: 50%;
  border: 0.8px solid #fff;
  background: rgba(38, 36, 36, 0.5);
  color: #fff;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}
.look__spot:hover,
.look__spot:focus-visible { background: #fff; color: #262424; border-color: #fff; box-shadow: 0 1px 6px rgba(0, 0, 0, 0.25); }
.look__spot svg { width: 14px; height: 14px; stroke: currentColor; stroke-width: 1.5; fill: none; }
.look__spot.is-open { background: #fff; color: #262424; border-color: #fff; z-index: 4; }

.look__pop {
  position: absolute;
  z-index: 3;
  width: 256px;
  display: flex;
  flex-direction: column;
  background: var(--c-surface-2);
  border-radius: 8px;
  overflow: hidden;
  color: var(--c-text);
  font-family: inherit;
  text-decoration: none;
}
.look__pop--down { margin-top: 14px; }
.look__pop--up { transform: translateY(calc(-100% - 14px)); }
.look__pop-img { display: block; width: 256px; height: 256px; background: #ebe9e6; }
.look__pop-img img { display: block; width: 100%; height: 100%; object-fit: cover; }
.look__pop-body { display: block; padding: 12px 16px 16px; }
.look__pop-name { display: block; margin-bottom: 4px; font-size: 16px; font-weight: 500; line-height: 24px; text-transform: uppercase; }
.look__pop:hover .look__pop-name { text-decoration: underline; }
.look__pop-price { display: flex; gap: 8px; font-size: 14px; line-height: 20px; }
.look__pop-price s { color: var(--c-muted); }
.look__pop-price .is-sale { color: var(--c-sale); }

/* Şerit */
.look-shelf { padding: 0 24px 80px; }
.look-shelf__title {
  display: flex;
  align-items: center;
  gap: 18px;
  margin: 0;
  padding: 48px 0 32px;
  font-size: 24px;
  font-weight: 500;
  line-height: 32px;
}
.look-shelf__badge {
  flex: none;
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: #d51920;
  color: #fff;
  cursor: pointer;
}
.look-shelf__badge svg { width: 22px; height: 22px; stroke: currentColor; stroke-width: 1.6; fill: none; }
.look-shelf__wrap { position: relative; }
.look-shelf__track {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: calc((100% - 50px) / 6);
  gap: 10px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}
.look-shelf__track::-webkit-scrollbar { display: none; }
.look-shelf__item { scroll-snap-align: start; min-width: 0; }
/* Orijinal şeritte kart yazıları biraz küçük: ad 16px/500, fiyat 13px/500 */
.look-shelf__item :deep(.card__name) { font-size: 16px; font-weight: 500; line-height: 20px; }
.look-shelf__item :deep(.card__price) { font-size: 13px; font-weight: 500; line-height: 17px; }
.look-shelf__arrow {
  position: absolute;
  top: 190px;
  width: 50px;
  height: 50px;
  display: grid;
  place-items: center;
  border: 0;
  background: var(--c-bg);
  color: var(--c-text);
  cursor: pointer;
  z-index: 2;
}
.look-shelf__arrow--prev { left: 0; }
.look-shelf__arrow--next { right: 0; }
.look-shelf__arrow svg { width: 22px; height: 22px; stroke: currentColor; stroke-width: 1.8; fill: none; }


@media (max-width: 1279px) {
  .look-shelf__track { grid-auto-columns: calc((100% - 30px) / 4); }
}
@media (max-width: 767px) {
  .look__top { grid-template-columns: 1fr; }
  .look__media { order: -1; }
  .look__text { padding: 30px 20px; }
  .look__pop { width: 220px; }
  .look__pop-img { width: 220px; height: 220px; }
  .look__title { font-size: 48px; line-height: 48px; }
  .look-shelf { padding: 40px 20px 60px; }
  .look-shelf__track { grid-auto-columns: calc((100% - 10px) / 2); }
}
</style>
