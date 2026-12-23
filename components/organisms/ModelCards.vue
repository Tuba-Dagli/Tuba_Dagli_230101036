<script setup lang="ts">
// Organism: beyaz zeminde yatay kaydırmalı model kartları (Snow › "Modele Göre Keşfet").
// Kart: krem zeminli görsel + altında ortalanmış model adı; fareyle gelince adın altında çizgi belirir.
// Masaüstünde 4 kart yan yana sığar; dar ekranda kaydırılır.
import type { ModelCardsSection } from '~/types'

defineProps<{ section: ModelCardsSection }>()

const failed = ref<Record<number, boolean>>({})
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
  const card = el.querySelector('.models__card')
  const step = card ? card.getBoundingClientRect().width + 8 : el.clientWidth * 0.9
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
  <section class="models" :aria-label="section.label">
    <div class="models__viewport">
      <ul ref="track" class="models__track" @scroll.passive="updateArrows">
        <li v-for="(item, index) in section.items" :key="item.to" class="models__card">
          <NuxtLink :to="item.to" class="models__link">
            <span class="models__media">
              <img v-if="item.image && !failed[index]" :src="item.image" :alt="item.alt" loading="lazy" @error="failed[index] = true" />
            </span>
            <span class="models__title"><span>{{ item.title }}</span></span>
          </NuxtLink>
        </li>
      </ul>

      <button v-show="canPrev" type="button" class="models__arrow models__arrow--prev" aria-label="Önceki modeller" @click="scrollByCard(-1)">
        <AppIcon name="chevron-left" :size="18" />
      </button>
      <button v-show="canNext" type="button" class="models__arrow models__arrow--next" aria-label="Sonraki modeller" @click="scrollByCard(1)">
        <AppIcon name="chevron-right" :size="18" />
      </button>
    </div>
  </section>
</template>

<style scoped>
.models {
  padding: 0 clamp(9.6px, 1vw, 14.4px) clamp(22.4px, 2.4vw, 35.2px);
  background: var(--c-bg);
}

.models__viewport {
  position: relative;
}

.models__track {
  display: flex;
  gap: 8px;
  margin: 0;
  padding: 0;
  overflow-x: auto;
  list-style: none;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
}

.models__track::-webkit-scrollbar {
  display: none;
}

.models__card {
  flex: 0 0 calc((100% - 24px) / 4);
  min-width: 0;
  scroll-snap-align: start;
}

.models__link {
  display: block;
  color: var(--c-text);
  text-decoration: none;
}

.models__media {
  display: block;
  aspect-ratio: 4 / 5;
  overflow: hidden;
  background: #e9e6e1;
}

.models__media img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;
}

.models__link:hover .models__media img {
  transform: scale(1.02);
}

.models__title {
  display: block;
  padding: clamp(12.8px, 1.6vw, 22.4px) 6.4px 0;
  font-size: clamp(12.2px, 1vw, 14.7px);
  font-weight: 700;
  text-align: center;
}

.models__title span {
  display: inline-block;
  padding-bottom: 2.4px;
  background: linear-gradient(var(--c-black), var(--c-black)) left bottom / 0 1.5px no-repeat;
  transition: background-size 0.25s ease;
}

.models__link:hover .models__title span,
.models__link:focus-visible .models__title span {
  background-size: 100% 1.5px;
}

.models__link:focus-visible {
  outline: 2px solid var(--c-ink);
  outline-offset: 3px;
}

.models__arrow {
  position: absolute;
  top: 0;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  margin-top: calc(((100% - 24px) / 4) * 0.625 - 20px);
  padding: 0;
  color: #222;
  background: rgba(255, 255, 255, 0.55);
  border: 0;
}

.models__arrow:hover {
  background: rgba(255, 255, 255, 0.85);
}

.models__arrow--prev {
  left: 0;
}

.models__arrow--next {
  right: 0;
}

@media (max-width: 900px) {
  .models__card {
    flex-basis: calc((100% - 8px) / 2.3);
  }

  .models__arrow {
    margin-top: calc(((100% - 8px) / 2.3) * 0.625 - 20px);
  }
}

@media (max-width: 560px) {
  .models__card {
    flex-basis: 72%;
  }

  .models__arrow {
    margin-top: calc(72% * 0.625 - 20px);
  }
}
</style>
