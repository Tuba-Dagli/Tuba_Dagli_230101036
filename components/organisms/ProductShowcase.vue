<script setup lang="ts">
// Organism: koyu zeminde başlıklı, yatay kaydırmalı büyük ürün kartları (ilk ödevdeki ProductRail; Snow › "Pisti ele geçir").
// Kart: dikey ürün görseli + altında altı çizili ürün adı (fiyat yazılmaz). Fareyle üstüne gelince kalp ve "+" görünür.
import type { ProductShowcaseSection } from '~/types'

const props = defineProps<{ section: ProductShowcaseSection }>()

const ui = useUiStore()
const { isFavorite, toggleFavorite } = useFavorites()
const products = computed(() => props.section.products ?? [])

const track = ref<HTMLElement | null>(null)
const canPrev = ref(false)
const canNext = ref(false)

function updateArrows(): void {
  const el = track.value
  if (!el) return
  canPrev.value = el.scrollLeft > 2
  canNext.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 2
}

function scrollByCard(direction: 1 | -1): void {
  const el = track.value
  if (!el) return
  const card = el.querySelector('.showcase__card')
  const step = card ? card.getBoundingClientRect().width + 16 : el.clientWidth * 0.9
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  el.scrollBy({ left: direction * step, behavior: reduce ? 'auto' : 'smooth' })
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
  <section v-if="products.length" class="showcase" :aria-label="section.title || section.label">
    <h2 v-if="section.title" class="showcase__title">{{ section.title }}</h2>

    <div class="showcase__viewport">
      <ul ref="track" class="showcase__track" @scroll.passive="updateArrows">
        <li v-for="product in products" :key="product.id" class="showcase__card">
          <div class="showcase__media">
            <NuxtLink :to="`/urun/${product.slug}`" class="showcase__image-link" tabindex="-1" aria-hidden="true">
              <AppImage :src="product.images[0] ?? ''" :alt="product.name" />
            </NuxtLink>
            <button
              type="button"
              class="showcase__icon showcase__fav"
              :class="{ 'is-active': isFavorite(product.id) }"
              :aria-pressed="isFavorite(product.id)"
              :aria-label="isFavorite(product.id) ? 'Favorilerden çıkar' : 'Favorilere ekle'"
              @click="toggleFavorite(product.id, product.name)"
            >
              <AppIcon :name="isFavorite(product.id) ? 'heart-filled' : 'heart'" :size="18" />
            </button>
            <button type="button" class="showcase__icon showcase__quick" aria-label="Hızlı ekle" @click="ui.openQuickView(product.id)">
              <AppIcon name="plus" :size="18" />
            </button>
          </div>
          <NuxtLink :to="`/urun/${product.slug}`" class="showcase__name">{{ product.name }}</NuxtLink>
        </li>
      </ul>

      <button v-show="canPrev" type="button" class="showcase__arrow showcase__arrow--prev" aria-label="Önceki ürünler" @click="scrollByCard(-1)">
        <AppIcon name="chevron-left" :size="18" />
      </button>
      <button v-show="canNext" type="button" class="showcase__arrow showcase__arrow--next" aria-label="Sonraki ürünler" @click="scrollByCard(1)">
        <AppIcon name="chevron-right" :size="18" />
      </button>
    </div>
  </section>
</template>

<style scoped>
.showcase {
  padding: clamp(19.2px, 2.4vw, 35.2px) clamp(12.8px, 1.3vw, 19.2px) clamp(32px, 3.6vw, 56px);
  color: #fff;
  background: #262424;
}

.showcase__title {
  margin: 0 0 clamp(11.2px, 1.2vw, 16px);
  font-family: var(--font-display);
  font-size: clamp(19.2px, 1.65vw, 25.6px);
  font-weight: 700;
  line-height: 1.1;
}

.showcase__viewport {
  position: relative;
}

.showcase__track {
  display: flex;
  gap: 16px;
  margin: 0;
  padding: 0;
  overflow-x: auto;
  list-style: none;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}

.showcase__track::-webkit-scrollbar {
  display: none;
}

/* Masaüstünde 3 kart ve bir sonrakinin bir kısmı görünür */
.showcase__card {
  flex: 0 0 calc((100% - 60px) / 3.22);
  min-width: 0;
  scroll-snap-align: start;
}

.showcase__media {
  position: relative;
  overflow: hidden;
  background: #e9e6e1;
}

.showcase__image-link {
  display: block;
}

.showcase__name {
  display: inline-block;
  margin: clamp(11.2px, 1.3vw, 19.2px) 0 0 16px;
  padding-bottom: 2.4px;
  color: #fff;
  font-size: clamp(12.2px, 1vw, 14.7px);
  font-weight: 500;
  text-decoration: none;
  /* Alt çizgi: fareyle üstüne gelince soldan sağa yeniden çizilir */
  background: linear-gradient(currentColor, currentColor) left bottom / 100% 1px no-repeat;
}

.showcase__name:hover,
.showcase__name:focus-visible {
  animation: showcase-underline 0.45s ease-out;
}

@keyframes showcase-underline {
  from {
    background-size: 0% 1px;
  }

  to {
    background-size: 100% 1px;
  }
}

.showcase__icon {
  position: absolute;
  top: 9.6px;
  display: grid;
  place-items: center;
  width: 30.4px;
  height: 30.4px;
  padding: 0;
  color: #111;
  background: transparent;
  border: 0;
  opacity: 0;
  transition: opacity 0.2s ease;
}

.showcase__fav {
  left: 8px;
}

.showcase__quick {
  right: 8px;
}

.showcase__card:hover .showcase__icon,
.showcase__icon:focus-visible,
.showcase__fav.is-active {
  opacity: 1;
}

.showcase__arrow {
  position: absolute;
  top: 0;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  /* Görsel alanı (4:5) ortası: kart genişliği × 1.25 / 2 */
  margin-top: calc(((100% - 48px) / 3.22) * 0.625 - 20px);
  padding: 0;
  color: #fff;
  background: rgba(60, 58, 58, 0.55);
  border: 0;
  transition: background-color 0.2s ease;
}

.showcase__arrow:hover {
  background: rgba(30, 28, 28, 0.8);
}

.showcase__arrow--prev {
  left: 0;
}

.showcase__arrow--next {
  right: 0;
}

.showcase__icon:focus-visible,
.showcase__arrow:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
}

@media (hover: none) {
  .showcase__icon {
    opacity: 1;
  }
}

@media (max-width: 720px) {
  .showcase__card {
    flex-basis: 78%;
  }

  .showcase__arrow {
    margin-top: calc(78% * 0.625 - 20px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .showcase__name:hover,
  .showcase__name:focus-visible {
    animation: none;
  }
}
</style>
