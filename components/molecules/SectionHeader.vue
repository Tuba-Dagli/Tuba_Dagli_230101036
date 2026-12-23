<script setup lang="ts">
// Molecule: bölüm başlığı + "Tümünü gör" bağlantısı + isteğe bağlı kaydırma okları
withDefaults(defineProps<{ title: string; linkLabel?: string; linkTo?: string; arrows?: boolean }>(), {
  linkLabel: 'Alışverişe başla',
  linkTo: '',
  arrows: false
})
defineEmits<{ prev: []; next: [] }>()
</script>

<template>
  <header class="section-head">
    <div>
      <AppHeading :level="2" variant="section">{{ title }}</AppHeading>
      <NuxtLink v-if="linkTo" :to="linkTo" class="section-head__link">{{ linkLabel }}</NuxtLink>
    </div>
    <div v-if="arrows" class="section-head__arrows">
      <button type="button" aria-label="Geri kaydır" @click="$emit('prev')"><AppIcon name="chevron-left" :size="20" /></button>
      <button type="button" aria-label="İleri kaydır" @click="$emit('next')"><AppIcon name="chevron-right" :size="20" /></button>
    </div>
  </header>
</template>

<style scoped>
.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
}

.section-head__link {
  display: inline-block;
  margin-top: 6px;
  color: var(--c-text);
  font-size: 16px;
  font-weight: 500;
}

.section-head__arrows {
  display: flex;
  gap: 8px;
}

.section-head__arrows button {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  background: var(--c-bg);
  border: 1px solid var(--c-text);
  border-radius: 50%;
}

@media (max-width: 767px) {
  .section-head__arrows {
    display: none;
  }
}
</style>
