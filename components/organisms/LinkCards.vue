<script setup lang="ts">
// Organism: gri şeritte büyük, altı çizili başlık bağlantıları + altında görselli kart şeridi
// (Kaykay › "Yeni Gelenler / Tüm Skate Ayakkabıları", Sörf › koleksiyonlar).
// hoverUnderline: başlıklar çizgisiz, üstüne gelince altı çizili. hoverTilt: üstüne gelinen başlık hafifçe kalkıp eğilir.
import type { LinkCardsSection } from '~/types'

defineProps<{ section: LinkCardsSection }>()
</script>

<template>
  <section class="link-cards">
    <nav
      v-if="section.links.length"
      class="link-cards__links"
      :class="{ 'is-hover-underline': section.hoverUnderline, 'is-hover-tilt': section.hoverTilt }"
      :aria-label="section.label"
    >
      <NuxtLink v-for="item in section.links" :key="item.label" :to="item.to" class="link-cards__link">{{ item.label }}</NuxtLink>
    </nav>

    <ul class="link-cards__grid">
      <li v-for="card in section.cards" :key="card.to + card.title">
        <NuxtLink :to="card.to" class="link-card" :aria-label="card.title ? undefined : card.alt">
          <img v-if="card.image" class="link-card__img" :src="card.image" :alt="card.alt" loading="lazy" />
          <span v-else class="link-card__img link-card__slot" aria-hidden="true"></span>
          <span v-if="card.title" class="link-card__title">{{ card.title }}</span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.link-cards {
  background: var(--c-bg);
}

.link-cards__links {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 16px;
  padding: clamp(24px, 2.4vw, 40px) clamp(12px, 1.6vw, 24px);
  background: var(--c-surface-2);
}

.link-cards__link {
  color: var(--c-ink);
  font-family: var(--font-display);
  font-size: clamp(24px, 2.6vw, 40px);
  font-weight: 500;
  line-height: 42px;
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 6px;
}

.link-cards__link:hover {
  opacity: 0.75;
}

.is-hover-underline .link-cards__link {
  text-decoration: none;
}

.is-hover-underline .link-cards__link:hover,
.is-hover-underline .link-cards__link:focus-visible {
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 6px;
}

/* Eğilme: alt çizgi metnin parçası olduğu için başlıkla birlikte kalkar */
.is-hover-tilt .link-cards__link {
  display: inline-block;
  transform-origin: left bottom;
  transition: transform 0.25s ease-out;
}

.is-hover-tilt .link-cards__link:hover,
.is-hover-tilt .link-cards__link:focus-visible {
  opacity: 1;
  transform: translateY(-4px) skewY(-3deg);
}

.link-cards__grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
  margin: 0;
  padding: 0 clamp(11.2px, 1.6vw, 24px) 16px;
  list-style: none;
}

.link-cards__links + .link-cards__grid {
  padding-top: 0;
}

.link-card {
  position: relative;
  display: block;
  overflow: hidden;
  aspect-ratio: 1080 / 1373;
  color: #fff;
  background: #d9d6d1;
}

.link-card__img {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.link-card__slot {
  background: #d9d6d1;
}

.link-card:hover .link-card__img {
  transform: scale(1.03);
}

.link-card::after {
  content: '';
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 30%;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.45), transparent);
  pointer-events: none;
}

.link-card__title {
  position: absolute;
  right: 16px;
  bottom: 17.6px;
  left: 16px;
  z-index: 1;
  font-size: clamp(12.8px, 1.05vw, 15.4px);
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 4px;
}

.link-cards__link:focus-visible,
.link-card:focus-visible {
  outline: 2px solid var(--c-ink);
  outline-offset: 3px;
}

@media (max-width: 720px) {
  .link-cards__grid {
    grid-auto-columns: 78%;
    grid-auto-flow: column;
    grid-template-columns: none;
    gap: 8px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
  }

  .link-cards__grid > li {
    scroll-snap-align: start;
  }
}

@media (prefers-reduced-motion: reduce) {
  .link-card__img,
  .is-hover-tilt .link-cards__link {
    transition: none;
  }

  .link-card:hover .link-card__img,
  .is-hover-tilt .link-cards__link:hover {
    transform: none;
  }
}
</style>
