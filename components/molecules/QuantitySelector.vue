<script setup lang="ts">
// Molecule: adet seçici (− adet +)
const props = withDefaults(defineProps<{ min?: number; max?: number; label?: string }>(), { min: 1, max: 10, label: 'Adet' })
const quantity = defineModel<number>({ default: 1 })

const set = (value: number): void => {
  quantity.value = Math.max(props.min, Math.min(props.max, value))
}
</script>

<template>
  <div class="qty" role="group" :aria-label="label">
    <button type="button" :disabled="quantity <= min" aria-label="Azalt" @click="set(quantity - 1)"><AppIcon name="minus" :size="16" /></button>
    <span class="qty__value" aria-live="polite">{{ quantity }}</span>
    <button type="button" :disabled="quantity >= max" aria-label="Artır" @click="set(quantity + 1)"><AppIcon name="plus" :size="16" /></button>
  </div>
</template>

<style scoped>
.qty {
  display: inline-flex;
  align-items: center;
  height: 36px;
  border: 0.8px solid var(--c-line);
}

button {
  display: grid;
  place-items: center;
  width: 34px;
  height: 100%;
  padding: 0;
  background: none;
  border: 0;
}

button:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.qty__value {
  min-width: 28px;
  font-size: 14px;
  text-align: center;
}
</style>
