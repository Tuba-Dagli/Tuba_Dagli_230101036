<script setup lang="ts">
// Atom: metin girişi (v-model)
withDefaults(
  defineProps<{
    id?: string
    type?: 'text' | 'email' | 'password' | 'tel' | 'search' | 'number' | 'date'
    placeholder?: string
    autocomplete?: string
    inputmode?: 'text' | 'email' | 'numeric' | 'tel' | 'search'
    maxlength?: number
    invalid?: boolean
    disabled?: boolean
    size?: 'md' | 'sm'
  }>(),
  {
    id: undefined,
    type: 'text',
    placeholder: '',
    autocomplete: 'off',
    inputmode: undefined,
    maxlength: undefined,
    invalid: false,
    disabled: false,
    size: 'md'
  }
)

const model = defineModel<string>({ default: '' })
defineEmits<{ blur: [] }>()
</script>

<template>
  <input
    :id="id"
    v-model="model"
    class="input"
    :class="[`input--${size}`, { 'is-invalid': invalid }]"
    :type="type"
    :placeholder="placeholder"
    :autocomplete="autocomplete"
    :inputmode="inputmode"
    :maxlength="maxlength"
    :disabled="disabled"
    :aria-invalid="invalid || undefined"
    @blur="$emit('blur')"
  />
</template>

<style scoped>
.input {
  width: 100%;
  padding: 0 12px;
  color: var(--c-muted-2);
  background: var(--c-bg);
  border: 0.8px solid var(--c-input);
  border-radius: 0;
  font-size: 14px;
  outline: none;
  transition: border-color 0.15s ease;
}

.input--md {
  height: 44px;
}

.input--sm {
  height: 39px;
}

.input:focus {
  border-color: var(--c-text);
}

.input.is-invalid {
  border-color: var(--c-sale);
}

.input:disabled {
  background: var(--c-surface-2);
}
</style>
