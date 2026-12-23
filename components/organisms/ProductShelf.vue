<script setup lang="ts">
// Organism: gri zeminde yatay kaydırmalı ürün şeridi (Kaykay › "Best Sellers", BMX tişörtleri).
// Kartlar ortak ürün kartıdır: kalp (favori), + (hızlı bakış), görsel/ad (ürün sayfası).
import type { ProductShelfSection } from '~/types'

const props = defineProps<{ section: ProductShelfSection }>()

const ui = useUiStore()
const { isFavorite, toggleFavorite } = useFavorites()
const products = computed(() => props.section.products ?? [])
const name = computed(() => props.section.title || props.section.label)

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
  <section v-if="products.length" class="shelf" :aria-label="name">
    <header class="shelf__bar" :class="{ 'shelf__bar--no-title': !section.title }">
      <h2 v-if="section.title" class="shelf__title">{{ section.title }}</h2>
      <div class="shelf__arrows">
        <button type="button" class="shelf__arrow" :disabled="!canPrev" aria-label="Önceki ürünler" @click="scrollByPage(-1)">
          <AppIcon name="chevron-left" :size="16" />
        </button>
        <button type="button" class="shelf__arrow" :disabled="!canNext" aria-label="Sonraki ürünler" @click="scrollByPage(1)">
          <AppIcon name="chevron-right" :size="16" />
        </button>
      </div>
    </header>

    <ul ref="track" class="shelf__track" tabindex="0" :aria-label="name" @scroll.passive="updateArrows">
      <li v-for="product in products" :key="product.id" class="shelf__item">
        <ProductCard
          :product="product"
          :favorite="isFavorite(product.id)"
          compact
          @toggle-favorite="toggleFavorite(product.id, product.name)"
          @quick-view="ui.openQuickView(product.id)"
        />
      </li>
    </ul>
  </section>
</template>

<style scoped>
.shelf {
  padding: clamp(22.4px, 2.4vw, 35.2px) 0 clamp(28.8px, 3vw, 44.8px);
  color: var(--c-ink);
  background: var(--c-surface-2);
}

.shelf__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12.8px;
  margin-bottom: 14.4px;
  padding: 0 clamp(11.2px, 1.6vw, 24px);
}

.shelf__bar--no-title {
  justify-content: flex-end;
}

.shelf__title {
  margin: 0;
  font-size: clamp(13.4px, 1.05vw, 16px);
  font-weight: 700;
  line-height: 1.2;
}

.shelf__arrows {
  display: flex;
  gap: 8px;
}

.shelf__arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  padding: 0;
  color: var(--c-ink);
  background: transparent;
  border: 1px solid var(--c-ink);
  border-radius: 50%;
  transition: background 0.2s ease, color 0.2s ease;
}

.shelf__arrow:not(:disabled):hover {
  color: var(--c-bg);
  background: var(--c-ink);
}

.shelf__arrow:disabled {
  color: var(--c-disabled-text);
  border-color: var(--c-line);
  cursor: default;
}

.shelf__track {
  display: flex;
  gap: 16px;
  margin: 0;
  padding: 0 clamp(11.2px, 1.6vw, 24px) 0 0;
  overflow-x: auto;
  list-style: none;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  overscroll-behavior-x: contain;
}

.shelf__track::-webkit-scrollbar {
  display: none;
}

.shelf__item {
  flex: 0 0 clamp(230px, 26.7vw, 520px);
  scroll-snap-align: start;
}

.shelf__arrow:focus-visible,
.shelf__track:focus-visible {
  outline: 2px solid var(--c-ink);
  outline-offset: 3px;
}

@media (max-width: 720px) {
  .shelf__item {
    flex-basis: 70%;
  }

  .shelf__track {
    gap: 8px;
  }

  .shelf__arrow {
    width: 30.4px;
    height: 30.4px;
  }
}
</style>
