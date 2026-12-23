<script setup lang="ts">
// Molecule: etiket + giriş alanı (slot) + hata mesajı
withDefaults(defineProps<{ label: string; forId: string; error?: string; hint?: string; required?: boolean }>(), {
  error: '',
  hint: '',
  required: false
})
</script>

<template>
  <div class="field" :class="{ 'has-error': error }">
    <label class="field__label" :for="forId">{{ label }}<span v-if="required" aria-hidden="true">*</span></label>
    <slot />
    <p v-if="error" :id="`${forId}-error`" class="field__error" role="alert">{{ error }}</p>
    <p v-else-if="hint" class="field__hint">{{ hint }}</p>
  </div>
</template>

<style scoped>
.field {
  display: flex;
  flex-direction: column;
  margin-bottom: 16px;
}

.field__label {
  color: var(--c-muted);
  font-size: 14px;
  font-weight: 500;
  line-height: 24px;
}

.field__error {
  margin-top: 4px;
  color: var(--c-sale);
  font-size: 12px;
  line-height: 16px;
}

.field__hint {
  margin-top: 4px;
  color: var(--c-muted);
  font-size: 12px;
}
</style>
