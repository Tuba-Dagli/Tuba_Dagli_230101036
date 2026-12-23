<script setup lang="ts">
// Atom: açılır liste (v-model)
import type { SelectOption } from '~/types'

withDefaults(
  defineProps<{ id?: string; options: SelectOption[]; placeholder?: string; invalid?: boolean; disabled?: boolean; ariaLabel?: string }>(),
  { id: undefined, placeholder: '', invalid: false, disabled: false, ariaLabel: undefined }
)

const model = defineModel<string>({ default: '' })
defineEmits<{ blur: [] }>()
</script>

<template>
  <div class="select" :class="{ 'is-invalid': invalid }">
    <select :id="id" v-model="model" :disabled="disabled" :aria-label="ariaLabel" :aria-invalid="invalid || undefined" @blur="$emit('blur')">
      <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
      <option v-for="option in options" :key="option.value" :value="option.value" :disabled="option.disabled">
        {{ option.label }}
      </option>
    </select>
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5" /></svg>
  </div>
</template>

<style scoped>
.select {
  position: relative;
  width: 100%;
}

select {
  width: 100%;
  height: 44px;
  padding: 0 36px 0 12px;
  color: var(--c-ink);
  background: var(--c-bg);
  border: 0.8px solid var(--c-input);
  border-radius: 0;
  font-size: 14px;
  appearance: none;
  cursor: pointer;
}

select:focus {
  border-color: var(--c-text);
  outline: none;
}

.is-invalid select {
  border-color: var(--c-sale);
}

svg {
  position: absolute;
  top: 50%;
  right: 10px;
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  transform: translateY(-50%);
  pointer-events: none;
}
</style>
