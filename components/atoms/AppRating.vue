<script setup lang="ts">
// Atom: yıldız puanı (0–5, yarım yıldız destekli)
const props = withDefaults(defineProps<{ value: number; size?: number; showValue?: boolean }>(), { size: 14, showValue: false })

const stars = computed(() =>
  Array.from({ length: 5 }, (_, index) => Math.max(0, Math.min(1, props.value - index)))
)
</script>

<template>
  <span class="rating" :aria-label="`5 üzerinden ${value.toFixed(1)} puan`" role="img">
    <svg v-for="(fill, index) in stars" :key="index" :width="size" :height="size" viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient :id="`star-${index}-${Math.round(fill * 100)}`">
          <stop :offset="`${fill * 100}%`" stop-color="currentColor" />
          <stop :offset="`${fill * 100}%`" stop-color="transparent" />
        </linearGradient>
      </defs>
      <path
        d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"
        :fill="`url(#star-${index}-${Math.round(fill * 100)})`"
        stroke="currentColor"
        stroke-width="1.4"
      />
    </svg>
    <span v-if="showValue" class="rating__value">{{ value.toFixed(1) }}</span>
  </span>
</template>

<style scoped>
.rating {
  display: inline-flex;
  align-items: center;
  gap: 2px;
  color: var(--c-text);
}

.rating__value {
  margin-left: 6px;
  font-size: 12px;
}
</style>
