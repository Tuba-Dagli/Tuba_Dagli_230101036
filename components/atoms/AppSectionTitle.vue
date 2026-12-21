<script setup lang="ts">
// Atom: beyaz zeminde sola hizalı bölüm başlığı (ilk ödevdeki SectionHeading; Snow › "Modele Göre Keşfet").
defineProps<{ title: string }>()
</script>

<template>
  <h2 class="section-title">{{ title }}</h2>
</template>

<style scoped>
.section-title {
  margin: 0;
  padding: clamp(17.6px, 1.6vw, 24px) clamp(12.8px, 1.6vw, 24px) clamp(9.6px, 1vw, 14.4px);
  color: #222;
  background: #fff;
  font-family: var(--font-display);
  font-size: clamp(17.9px, 1.4vw, 22.4px);
  font-weight: 700;
  line-height: 1.15;
}
</style>
