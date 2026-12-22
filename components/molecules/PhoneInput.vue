<script setup lang="ts">
// Molecule: +90 ön ekli telefon alanı; yazarken 000-000-00-00 biçimine çevirir (v-model biçimli metni tutar)
withDefaults(defineProps<{ id: string; invalid?: boolean; disabled?: boolean }>(), { invalid: false, disabled: false })

const model = defineModel<string>({ default: '' })
defineEmits<{ blur: [] }>()

function onInput(value: string): void {
  model.value = formatPhone(value)
}
</script>

<template>
  <div class="phone">
    <span class="phone__prefix"><span class="phone__flag" aria-hidden="true"></span>+90</span>
    <AppInput
      :id="id"
      :model-value="model"
      type="tel"
      inputmode="tel"
      autocomplete="tel-national"
      placeholder="000-000-00-00"
      :maxlength="13"
      :invalid="invalid"
      :disabled="disabled"
      @update:model-value="onInput"
      @blur="$emit('blur')"
    />
  </div>
</template>

<style scoped>
.phone {
  display: grid;
  grid-template-columns: 86px minmax(0, 1fr);
  gap: 4px;
}

.phone__prefix {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 44px;
  border: 0.8px solid var(--c-input);
  border-radius: 4px;
  font-size: 14px;
  font-weight: 600;
}

.phone__flag {
  width: 20px;
  height: 13px;
  background: #e30a17 radial-gradient(circle at 42% 50%, #fff 0 3px, transparent 3.2px);
}
</style>
