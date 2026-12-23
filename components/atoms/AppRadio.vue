<script setup lang="ts">
// Atom: seçenek düğmesi (v-model)
withDefaults(defineProps<{ value: string; name: string; label?: string; disabled?: boolean }>(), { label: '', disabled: false })

const model = defineModel<string>({ default: '' })
</script>

<template>
  <label class="radio" :class="{ 'is-checked': model === value, 'is-disabled': disabled }">
    <input v-model="model" type="radio" :name="name" :value="value" :disabled="disabled" />
    <span class="radio__dot" aria-hidden="true"></span>
    <span class="radio__label"><slot>{{ label }}</slot></span>
  </label>
</template>

<style scoped>
.radio {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 14px;
  line-height: 20px;
  cursor: pointer;
}

input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.radio__dot {
  flex: none;
  width: 18px;
  height: 18px;
  margin-top: 1px;
  border: 1px solid var(--c-muted);
  border-radius: 50%;
}

.is-checked .radio__dot {
  border: 5px solid var(--c-text);
}

input:focus-visible + .radio__dot {
  outline: 2px solid var(--c-ink);
  outline-offset: 2px;
}

.radio__label {
  flex: 1;
}

.is-disabled {
  cursor: not-allowed;
  opacity: 0.5;
}
</style>
