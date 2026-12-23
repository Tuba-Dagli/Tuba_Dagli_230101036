<script setup lang="ts">
// Atom: onay kutusu (v-model boolean)
withDefaults(defineProps<{ id?: string; label?: string; invalid?: boolean; disabled?: boolean }>(), {
  id: undefined,
  label: '',
  invalid: false,
  disabled: false
})

const model = defineModel<boolean>({ default: false })
</script>

<template>
  <label class="checkbox" :class="{ 'is-invalid': invalid, 'is-disabled': disabled }">
    <input :id="id" v-model="model" type="checkbox" :disabled="disabled" />
    <span class="checkbox__box" aria-hidden="true"></span>
    <span class="checkbox__label"><slot>{{ label }}</slot></span>
  </label>
</template>

<style scoped>
.checkbox {
  position: relative;
  display: inline-flex;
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

.checkbox__box {
  flex: none;
  width: 18px;
  height: 18px;
  margin-top: 1px;
  background: var(--c-bg);
  border: 1px solid var(--c-muted);
}

input:checked + .checkbox__box {
  background: var(--c-dark) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M5 12l5 5 9-10' fill='none' stroke='white' stroke-width='3'/%3E%3C/svg%3E") center / 14px no-repeat;
  border-color: var(--c-dark);
}

input:focus-visible + .checkbox__box {
  outline: 2px solid var(--c-ink);
  outline-offset: 2px;
}

.is-invalid .checkbox__box {
  border-color: var(--c-sale);
}

.is-disabled {
  cursor: not-allowed;
  opacity: 0.5;
}
</style>
