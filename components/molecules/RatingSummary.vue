<script setup lang="ts">
// Molecule: ortalama puan + değerlendirme sayısı
withDefaults(defineProps<{ rating: number; count: number; size?: number }>(), { size: 14 })
</script>

<template>
  <p class="rating-summary">
    <AppRating :value="rating" :size="size" />
    <span>{{ rating.toFixed(1) }}</span>
    <span class="rating-summary__count">({{ count }} değerlendirme)</span>
  </p>
</template>

<style scoped>
.rating-summary {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
}

.rating-summary__count {
  color: var(--c-muted);
}
</style>
