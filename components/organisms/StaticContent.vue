<script setup lang="ts">
// Organism: statik içerik gövdesi. Hedef sitedeki üç sayfa tipine göre üç görünüm:
// - "plain": sözleşme metinleri (başlık + paragraflar), InfoPageShell içinde kullanılır
// - "accordion": yardım sayfaları (her bölüm açılır kapanır bir satır), InfoPageShell içinde kullanılır
// - "story": marka sayfaları (tam genişlik fotoğraf + fotoğraflı, sırayla yer değiştiren bölümler)
import type { StaticPageContent } from '~/types'

withDefaults(defineProps<{ page: StaticPageContent; variant?: 'plain' | 'accordion' | 'story' }>(), { variant: 'plain' })
const open = ref<Record<number, boolean>>({ 0: true })
const anchor = (index: number): string => `bolum-${index + 1}`
</script>

<template>
  <article v-if="variant === 'story'" class="story">
    <header class="story__hero">
      <img v-if="page.heroImage" :src="page.heroImage" :alt="page.title" class="story__hero-img" />
      <div class="story__hero-text">
        <AppHeading :level="1" variant="display">{{ page.title }}</AppHeading>
        <p>{{ page.description }}</p>
      </div>
    </header>
    <section
      v-for="(section, index) in page.sections"
      :id="anchor(index)"
      :key="section.heading"
      class="story__row"
      :class="{ 'story__row--reverse': index % 2 === 1, 'story__row--text': !section.image }"
    >
      <div v-if="section.image" class="story__media"><AppImage :src="section.image" :alt="section.heading" ratio="4 / 3" /></div>
      <div class="story__text">
        <h2>{{ section.heading }}</h2>
        <p v-for="paragraph in section.paragraphs" :key="paragraph">{{ paragraph }}</p>
      </div>
    </section>
    <slot />
  </article>

  <div v-else-if="variant === 'accordion'" class="static">
    <AccordionItem v-for="(section, index) in page.sections" :id="anchor(index)" :key="section.heading" v-model:open="open[index]" :title="section.heading">
      <p v-for="paragraph in section.paragraphs" :key="paragraph">{{ paragraph }}</p>
    </AccordionItem>
    <slot />
  </div>

  <div v-else class="static">
    <section v-for="(section, index) in page.sections" :id="anchor(index)" :key="section.heading" class="static__section">
      <h2>{{ section.heading }}</h2>
      <p v-for="paragraph in section.paragraphs" :key="paragraph">{{ paragraph }}</p>
    </section>
    <slot />
  </div>
</template>

<style scoped>
.static p {
  margin-bottom: 10px;
  font-size: 14px;
  line-height: 22px;
}

.static__section {
  padding-top: 16px;
  scroll-margin-top: calc(var(--header-h) + 16px);
}

.static__section h2 {
  margin-bottom: 8px;
  font-size: 16px;
  font-weight: 600;
}

.story__hero {
  position: relative;
  display: grid;
  align-items: end;
  min-height: 70vh;
  color: #fff;
  background: #1b1b1b;
}

.story__hero-img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.story__hero::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.55), transparent 55%);
}

.story__hero-text {
  position: relative;
  z-index: 1;
  max-width: 760px;
  padding: 0 var(--page-pad) 48px;
}

.story__hero-text p {
  margin-top: 12px;
  font-size: 18px;
  line-height: 26px;
}

.story__row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 48px;
  align-items: center;
  padding: 48px var(--page-pad) 0;
}

.story__row--reverse .story__media {
  order: 2;
}

.story__row--text {
  grid-template-columns: minmax(0, 760px);
  justify-content: center;
}

.story__text h2 {
  margin-bottom: 12px;
  font-family: var(--font-display);
  font-size: clamp(28px, 3vw, 40px);
  font-weight: 600;
  line-height: 1.05;
  text-transform: uppercase;
}

.story__text p {
  margin-bottom: 12px;
  font-size: 16px;
  line-height: 25px;
}

@media (max-width: 767px) {
  .story__row {
    grid-template-columns: minmax(0, 1fr);
    gap: 20px;
    padding-top: 32px;
  }

  .story__row--reverse .story__media {
    order: 0;
  }
}
</style>
