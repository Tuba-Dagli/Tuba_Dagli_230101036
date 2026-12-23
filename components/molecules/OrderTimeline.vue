<script setup lang="ts">
// Molecule: sipariş durum çizelgesi
import type { OrderStatus } from '~/types'

const props = defineProps<{ status: OrderStatus }>()
const STEPS: OrderStatus[] = ['alindi', 'hazirlaniyor', 'kargoda', 'teslim-edildi']
const currentIndex = computed(() => STEPS.indexOf(props.status))
const steps = STEPS.map((key) => ({ key, label: ORDER_STATUS_LABELS[key] ?? key }))
</script>

<template>
  <p v-if="status === 'iptal'" class="timeline__cancel">Bu sipariş iptal edildi.</p>
  <ol v-else class="timeline">
    <li v-for="(step, index) in steps" :key="step.key" :class="{ 'is-done': index <= currentIndex, 'is-current': index === currentIndex }">
      <span class="timeline__dot" aria-hidden="true"></span>
      <span>{{ step.label }}</span>
    </li>
  </ol>
</template>

<style scoped>
.timeline {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: 0;
  padding: 0;
  list-style: none;
}

.timeline li {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  color: var(--c-muted);
  font-size: 12px;
  text-align: center;
}

.timeline li::before {
  content: '';
  position: absolute;
  top: 7px;
  right: 50%;
  left: -50%;
  height: 2px;
  background: var(--c-line);
}

.timeline li:first-child::before {
  display: none;
}

.timeline li.is-done::before {
  background: var(--c-text);
}

.timeline__dot {
  position: relative;
  z-index: 1;
  width: 16px;
  height: 16px;
  background: var(--c-bg);
  border: 2px solid var(--c-line);
  border-radius: 50%;
}

.is-done {
  color: var(--c-text);
}

.is-done .timeline__dot {
  background: var(--c-text);
  border-color: var(--c-text);
}

.is-current span:last-child {
  font-weight: 700;
}

.timeline__cancel {
  color: var(--c-sale);
  font-weight: 600;
}
</style>
