<script setup lang="ts">
// Molecule: "Hızlı Görünüm" çekmecesindeki beden listesi: her satırda beden ve fiyat; seçili satır siyah,
// stokta olmayan beden üstü çizili ve seçilemez.
import type { ProductSize } from '~/types'

const props = withDefaults(defineProps<{ sizes: ProductSize[]; price: number; name: string; invalid?: boolean }>(), { invalid: false })
const selected = defineModel<string>({ default: '' })

const priceText = computed(() => formatPrice(props.price))
</script>

<template>
  <fieldset class="sizes">
    <legend class="sizes__title">Beden <span class="sizes__required" aria-hidden="true">*</span></legend>
    <p v-if="invalid" class="sizes__error" role="alert">Lütfen bir beden seç.</p>
    <label v-for="size in sizes" :key="size.label" class="sizes__row" :class="{ 'is-selected': selected === size.label, 'is-out': size.stock === 0 }">
      <input v-model="selected" type="radio" :name="name" :value="size.label" :disabled="size.stock === 0" />
      <span>{{ size.label }}</span>
      <span>{{ priceText }}</span>
    </label>
  </fieldset>
</template>

<style scoped>
.sizes {
  margin: 0;
  padding: 0;
  border: 0;
}

.sizes__title {
  padding: 12px 24px;
  font-size: 14px;
  font-weight: 700;
}

.sizes__required,
.sizes__error {
  color: var(--c-sale);
}

.sizes__error {
  padding: 0 24px 12px;
  font-size: 13px;
}

.sizes__row {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 48px;
  padding: 0 24px;
  border-bottom: 1px solid var(--c-line);
  font-size: 14px;
  cursor: pointer;
}

.sizes__row:hover {
  background: var(--c-surface);
}

.sizes__row.is-selected {
  color: #fff;
  background: var(--c-black);
}

.sizes__row.is-out {
  color: var(--c-disabled-text);
  text-decoration: line-through;
  cursor: not-allowed;
}

.sizes__row input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.sizes__row:focus-within {
  outline: 2px solid var(--c-ink);
  outline-offset: -4px;
}
</style>
