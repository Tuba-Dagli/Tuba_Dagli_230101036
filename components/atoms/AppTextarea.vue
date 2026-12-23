<script setup lang="ts">
// Atom: çok satırlı metin girişi
withDefaults(defineProps<{ id?: string; rows?: number; maxlength?: number; placeholder?: string; invalid?: boolean }>(), {
  id: undefined,
  rows: 4,
  maxlength: 1000,
  placeholder: '',
  invalid: false
})

const model = defineModel<string>({ default: '' })
defineEmits<{ blur: [] }>()
</script>

<template>
  <textarea
    :id="id"
    v-model="model"
    class="textarea"
    :class="{ 'is-invalid': invalid }"
    :rows="rows"
    :maxlength="maxlength"
    :placeholder="placeholder"
    :aria-invalid="invalid || undefined"
    @blur="$emit('blur')"
  />
</template>

<style scoped>
.textarea {
  width: 100%;
  padding: 10px 12px;
  color: var(--c-muted-2);
  border: 0.8px solid var(--c-input);
  border-radius: 0;
  font-size: 14px;
  line-height: 20px;
  resize: vertical;
}

.textarea:focus {
  border-color: var(--c-text);
  outline: none;
}

.textarea.is-invalid {
  border-color: var(--c-sale);
}
</style>
