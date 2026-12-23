<script setup lang="ts">
// Molecule: iki uçlu fiyat kaydırıcısı (orijinal sitedeki filtre panelinin "Fiyat" bölümü).
// Üstte seçili alt ve üst sınır yazılır; bırakınca "change" olayıyla yeni aralık bildirilir.
const props = withDefaults(defineProps<{ min: number; max: number; low?: number | null; high?: number | null; step?: number }>(), {
  low: null,
  high: null,
  step: 5
})
const emit = defineEmits<{ change: [value: { low: number | undefined; high: number | undefined }] }>()

const lowValue = ref(props.low ?? props.min)
const highValue = ref(props.high ?? props.max)
watch(
  () => [props.low, props.high, props.min, props.max] as const,
  ([low, high, min, max]) => {
    lowValue.value = low ?? min
    highValue.value = high ?? max
  }
)

const span = computed(() => Math.max(props.max - props.min, 1))
const barStyle = computed(() => ({
  left: `${((lowValue.value - props.min) / span.value) * 100}%`,
  right: `${100 - ((highValue.value - props.min) / span.value) * 100}%`
}))

function onLow(event: Event): void {
  const value = Number((event.target as HTMLInputElement).value)
  lowValue.value = Math.min(value, highValue.value)
}

function onHigh(event: Event): void {
  const value = Number((event.target as HTMLInputElement).value)
  highValue.value = Math.max(value, lowValue.value)
}

function commit(): void {
  emit('change', {
    low: lowValue.value > props.min ? lowValue.value : undefined,
    high: highValue.value < props.max ? highValue.value : undefined
  })
}
</script>

<template>
  <div class="price-range">
    <div class="price-range__labels">
      <span>{{ lowValue }}</span>
      <span>{{ highValue }}</span>
    </div>
    <div class="price-range__slider">
      <div class="price-range__track"><div class="price-range__bar" :style="barStyle"></div></div>
      <input
        type="range"
        :min="min"
        :max="max"
        :step="step"
        :value="lowValue"
        aria-label="En düşük fiyat"
        @input="onLow"
        @change="commit"
      />
      <input
        type="range"
        :min="min"
        :max="max"
        :step="step"
        :value="highValue"
        aria-label="En yüksek fiyat"
        @input="onHigh"
        @change="commit"
      />
    </div>
  </div>
</template>

<style scoped>
.price-range__labels {
  display: flex;
  justify-content: space-between;
  font-size: 14px;
}

.price-range__slider {
  position: relative;
  height: 24px;
  margin: 12px 0;
}

.price-range__track {
  position: absolute;
  top: 50%;
  right: 0;
  left: 0;
  height: 2px;
  background: var(--c-line);
  transform: translateY(-50%);
}

.price-range__bar {
  position: absolute;
  top: 0;
  bottom: 0;
  background: var(--c-text);
}

.price-range input {
  position: absolute;
  inset: 0;
  width: 100%;
  margin: 0;
  background: none;
  pointer-events: none;
  appearance: none;
}

.price-range input::-webkit-slider-thumb {
  width: 18px;
  height: 18px;
  background: var(--c-bg);
  border: 2px solid var(--c-text);
  border-radius: 50%;
  pointer-events: auto;
  cursor: pointer;
  appearance: none;
}

.price-range input::-moz-range-thumb {
  width: 14px;
  height: 14px;
  background: var(--c-bg);
  border: 2px solid var(--c-text);
  border-radius: 50%;
  pointer-events: auto;
  cursor: pointer;
}

.price-range input:focus-visible::-webkit-slider-thumb {
  outline: 2px solid var(--c-text);
  outline-offset: 2px;
}
</style>
