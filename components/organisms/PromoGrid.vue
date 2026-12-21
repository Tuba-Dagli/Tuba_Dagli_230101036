<script setup lang="ts">
// Organism: tanıtım kartları (hediye rehberi, çocuk, koleksiyon…)
import type { Banner } from '~/types'

defineProps<{ banners: Banner[] }>()
</script>

<template>
  <section class="promo" aria-label="Öne çıkanlar">
    <NuxtLink v-for="banner in banners" :key="banner.id" :to="banner.ctaLink" class="promo__card" :class="`promo__card--${banner.theme}`">
      <AppImage :src="banner.image" :alt="banner.title" ratio="4 / 5" />
      <div class="promo__text">
        <h2 class="promo__title">{{ banner.title }}</h2>
        <p class="promo__subtitle">{{ banner.subtitle }}</p>
        <span class="promo__cta">{{ banner.ctaLabel }}</span>
      </div>
    </NuxtLink>
  </section>
</template>

<style scoped>
.promo {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
  padding: 48px var(--page-pad) 0;
}

.promo__card {
  position: relative;
  display: block;
  color: #fff;
  text-decoration: none;
}

.promo__card::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.5), transparent 55%);
}

.promo__text {
  position: absolute;
  right: 20px;
  bottom: 20px;
  left: 20px;
  z-index: 1;
}

.promo__title {
  font-family: var(--font-display);
  font-size: clamp(26px, 2.6vw, 40px);
  font-weight: 600;
  line-height: 1;
  text-transform: uppercase;
}

.promo__subtitle {
  margin: 6px 0 10px;
  font-size: 15px;
}

.promo__cta {
  font-size: 15px;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 5px;
}

@media (max-width: 767px) {
  .promo {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
