<script setup lang="ts">
// Organism: kenardan kenara görsel kutular (fotoğraf + altı çizili kısa ad), hedef sitedeki düzen.
// Ana sayfada Kadın / Erkek / Çocuk kategorileri, spor sayfalarında yeni ürünler için kullanılır.
import type { TileItem } from '~/types'

withDefaults(defineProps<{ items: TileItem[]; title?: string; showTitle?: boolean; ratio?: string; priority?: boolean }>(), {
  title: 'Kategoriler',
  showTitle: false,
  ratio: '5 / 7',
  // priority: ilk kutu telefonda ilk ekranda göründüğü için öncelikli yüklenir
  priority: false
})
</script>

<template>
  <section class="tiles" :class="{ 'tiles--titled': showTitle }" :aria-label="title">
    <h2 :class="showTitle ? 'tiles__title' : 'visually-hidden'">{{ title }}</h2>
    <ul class="tiles__list">
      <li v-for="(item, index) in items" :key="item.to">
        <NuxtLink :to="item.to" class="tiles__card">
          <AppImage :src="item.image" :alt="item.label" :ratio="ratio" :priority="priority && index === 0" />
          <span class="tiles__name">{{ item.label }}</span>
        </NuxtLink>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.tiles__list {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.tiles__card {
  position: relative;
  display: block;
  color: #fff;
  text-decoration: none;
}

.tiles__card::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.65), rgba(0, 0, 0, 0.25) 22%, transparent 40%);
  transition: background-color 0.2s;
}

.tiles__card:hover::after {
  background-color: rgba(0, 0, 0, 0.08);
}

.tiles__name {
  position: absolute;
  bottom: 40px;
  left: 20px;
  z-index: 1;
  font-size: 20px;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 4px;
}

.tiles--titled {
  padding: 48px var(--page-pad) 0;
}

.tiles--titled .tiles__list {
  gap: 8px;
}

.tiles__title {
  margin-bottom: 20px;
  font-size: 20px;
  font-weight: 600;
}

@media (max-width: 767px) {
  .tiles__list {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
