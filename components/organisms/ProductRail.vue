<script setup lang="ts">
// Organism: yatay kaydırılan ürün şeridi (ana sayfa, benzer ürünler, son bakılanlar)
import type { Product } from '~/types'

withDefaults(
  defineProps<{ title: string; products: Product[]; linkTo?: string; linkLabel?: string; loading?: boolean }>(),
  { linkTo: '', linkLabel: 'Tümünü gör', loading: false }
)

const ui = useUiStore()
const { isFavorite, toggleFavorite } = useFavorites()
const track = ref<HTMLElement | null>(null)

function scroll(direction: 1 | -1): void {
  const el = track.value
  if (!el) return
  el.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: 'smooth' })
}
</script>

<template>
  <section class="rail" :aria-label="title">
    <SectionHeader :title="title" :link-to="linkTo" :link-label="linkLabel" arrows @prev="scroll(-1)" @next="scroll(1)" />
    <ul ref="track" class="rail__track">
      <template v-if="loading">
        <li v-for="index in 5" :key="`s-${index}`" class="rail__item"><ProductCardSkeleton /></li>
      </template>
      <template v-else>
        <li v-for="product in products" :key="product.id" class="rail__item">
          <ProductCard
            :product="product"
            :favorite="isFavorite(product.id)"
            @toggle-favorite="toggleFavorite(product.id, product.name)"
            @quick-view="ui.openQuickView(product.id)"
          />
        </li>
      </template>
    </ul>
  </section>
</template>

<style scoped>
.rail {
  padding: 48px 0 0 var(--page-pad);
}

.rail :deep(.section-head) {
  padding-right: var(--page-pad);
}

.rail__track {
  display: grid;
  grid-auto-columns: calc((100% - 3 * 8px) / 4.3);
  grid-auto-flow: column;
  gap: 8px;
  margin: 0;
  padding: 0 var(--page-pad) 8px 0;
  overflow-x: auto;
  list-style: none;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}

.rail__track::-webkit-scrollbar {
  display: none;
}

.rail__item {
  scroll-snap-align: start;
}

@media (max-width: 1023px) {
  .rail__track {
    grid-auto-columns: calc((100% - 2 * 8px) / 2.6);
  }
}

@media (max-width: 575px) {
  .rail__track {
    grid-auto-columns: 72%;
  }
}
</style>
