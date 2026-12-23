<script setup lang="ts">
// Atom: renk örneği (filtre panelinde)
withDefaults(defineProps<{ hex: string; label: string; selected?: boolean; size?: number }>(), { selected: false, size: 24 })
defineEmits<{ toggle: [] }>()
</script>

<template>
  <button
    type="button"
    class="swatch"
    :class="{ 'is-selected': selected }"
    :aria-pressed="selected"
    :title="label"
    @click="$emit('toggle')"
  >
    <span class="swatch__color" :style="{ background: hex, width: `${size}px`, height: `${size}px` }"></span>
    <span class="swatch__label">{{ label }}</span>
  </button>
</template>

<style scoped>
.swatch {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 4px 0;
  background: none;
  border: 0;
  font-size: 14px;
  text-align: left;
}

.swatch__color {
  flex: none;
  border: 1px solid var(--c-line);
  border-radius: 50%;
  box-shadow: inset 0 0 0 2px var(--c-bg);
}

.is-selected .swatch__color {
  border-color: var(--c-text);
  box-shadow: inset 0 0 0 2px var(--c-bg), 0 0 0 1px var(--c-text);
}

.is-selected .swatch__label {
  font-weight: 700;
}
</style>
