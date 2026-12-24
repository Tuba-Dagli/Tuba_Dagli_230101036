<script setup lang="ts">
// Molecule: adet seçici (− adet +). "removable" iken adet en azdaysa eksi yerine çöp kutusu görünür (mini sepet).
const props = withDefaults(defineProps<{ min?: number; max?: number; label?: string; removable?: boolean }>(), {
  min: 1,
  max: 10,
  label: 'Adet',
  removable: false
})
const emit = defineEmits<{ remove: [] }>()
const quantity = defineModel<number>({ default: 1 })

const showTrash = computed(() => props.removable && quantity.value <= props.min)

const set = (value: number): void => {
  quantity.value = Math.max(props.min, Math.min(props.max, value))
}
</script>

<template>
  <div class="qty" role="group" :aria-label="label">
    <button v-if="showTrash" type="button" aria-label="Sepetten çıkar" @click="emit('remove')"><AppIcon name="trash" :size="16" /></button>
    <button v-else type="button" :disabled="quantity <= min" aria-label="Azalt" @click="set(quantity - 1)"><AppIcon name="minus" :size="14" /></button>
    <span class="qty__value" aria-live="polite">{{ quantity }}</span>
    <button type="button" :disabled="quantity >= max" aria-label="Artır" @click="set(quantity + 1)"><AppIcon name="plus" :size="14" /></button>
  </div>
</template>

<style scoped>
.qty {
  display: inline-flex;
  height: var(--qty-size, 32px);
  border: 1px solid var(--c-muted);
}

button {
  display: grid;
  place-items: center;
  width: var(--qty-size, 32px);
  height: 100%;
  padding: 0;
  color: inherit;
  background: none;
  border: 0;
}

button:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.qty__value {
  display: grid;
  place-items: center;
  min-width: calc(var(--qty-size, 32px) + 4px);
  border: solid var(--c-muted);
  border-width: 0 1px;
  font-size: 14px;
  font-weight: 600;
}
</style>
