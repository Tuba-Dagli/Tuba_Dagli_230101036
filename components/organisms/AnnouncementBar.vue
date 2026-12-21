<script setup lang="ts">
// Organism: sayfanın üstündeki kayan duyuru şeridi (metinler utils/navigation.ts'de)
const messages = ANNOUNCEMENTS
const copies = [1, 2, 3]
</script>

<template>
  <div class="announcement" role="region" aria-label="Duyurular">
    <ul class="visually-hidden">
      <li v-for="message in messages" :key="message">{{ message }}</li>
    </ul>
    <NuxtLink to="/kampanya" class="announcement__viewport" aria-hidden="true" tabindex="-1">
      <div class="announcement__track">
        <div v-for="loop in 2" :key="loop" class="announcement__group">
          <template v-for="copy in copies" :key="copy">
            <span v-for="message in messages" :key="`${copy}-${message}`" class="announcement__item">{{ message }}</span>
          </template>
        </div>
      </div>
    </NuxtLink>
  </div>
</template>

<style scoped>
.announcement {
  position: relative;
  z-index: calc(var(--z-header) + 1);
  height: var(--announcement-h);
  overflow: hidden;
  color: #fff;
  background: #000;
}

.announcement__viewport {
  display: block;
  height: 100%;
  color: inherit;
  text-decoration: none;
}

.announcement__track {
  display: flex;
  width: max-content;
  height: 100%;
  animation: announcement-scroll 45s linear infinite;
}

.announcement:hover .announcement__track {
  animation-play-state: paused;
}

.announcement__group {
  display: flex;
  flex: none;
  align-items: center;
}

.announcement__item {
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.announcement__item::after {
  content: '•';
  margin: 0 24px;
}

@keyframes announcement-scroll {
  to {
    transform: translateX(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .announcement__track {
    animation: none;
  }
}
</style>
