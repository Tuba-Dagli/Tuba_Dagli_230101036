<script setup lang="ts">
// Molecule: sıralama seçimi
import type { SortOption } from '~/types'

const sort = defineModel<SortOption>({ default: 'recommended' })
const options = SORT_OPTIONS
</script>

<template>
  <label class="sort">
    <span class="sort__label">Sırala:</span>
    <select v-model="sort" aria-label="Sıralama">
      <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
    </select>
    <AppIcon name="chevron-down" :size="18" />
  </label>
</template>

<style scoped>
.sort {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 16px;
  cursor: pointer;
}

select {
  padding: 4px 24px 4px 0;
  background: none;
  border: 0;
  font-size: 16px;
  appearance: none;
  cursor: pointer;
}

.sort :deep(.icon) {
  position: absolute;
  right: 0;
  pointer-events: none;
}

@media (max-width: 767px) {
  .sort__label {
    display: none;
  }
}
</style>
