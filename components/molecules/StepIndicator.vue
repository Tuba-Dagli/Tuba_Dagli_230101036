<script setup lang="ts">
// Molecule: ödeme adımı göstergesi
defineProps<{ steps: Array<{ key: string; label: string }>; current: string; completed: string[] }>()
</script>

<template>
  <ol class="steps" aria-label="Ödeme adımları">
    <li
      v-for="(step, index) in steps"
      :key="step.key"
      class="steps__item"
      :class="{ 'is-current': step.key === current, 'is-done': completed.includes(step.key) && step.key !== current }"
      :aria-current="step.key === current ? 'step' : undefined"
    >
      <span class="steps__index">
        <AppIcon v-if="completed.includes(step.key) && step.key !== current" name="check" :size="14" />
        <template v-else>{{ index + 1 }}</template>
      </span>
      <span class="steps__label">{{ step.label }}</span>
    </li>
  </ol>
</template>

<style scoped>
.steps {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.steps__item {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--c-muted);
  font-size: 14px;
}

.steps__item + .steps__item::before {
  content: '';
  width: 48px;
  height: 1px;
  margin-right: 8px;
  background: var(--c-line);
}

.steps__index {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border: 1px solid currentColor;
  border-radius: 50%;
  font-size: 12px;
}

.is-current,
.is-done {
  color: var(--c-text);
}

.is-current .steps__index {
  color: #fff;
  background: var(--c-dark);
  border-color: var(--c-text);
}

.is-current .steps__label {
  font-weight: 500;
}

@media (max-width: 767px) {
  .steps__item + .steps__item::before {
    width: 16px;
  }

  .steps__label {
    font-size: 12px;
  }
}
</style>
