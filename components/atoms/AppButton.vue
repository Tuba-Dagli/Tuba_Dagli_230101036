<script setup lang="ts">
// Atom: düğme. `to` verilirse bağlantı (NuxtLink) olarak çizilir.
const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'outline' | 'link' | 'light'
    size?: 'sm' | 'md' | 'lg'
    type?: 'button' | 'submit' | 'reset'
    to?: string
    block?: boolean
    loading?: boolean
    disabled?: boolean
  }>(),
  { variant: 'primary', size: 'md', type: 'button', to: undefined, block: false, loading: false, disabled: false }
)

defineEmits<{ click: [event: MouseEvent] }>()

const classes = computed(() => [
  'btn',
  `btn--${props.variant}`,
  `btn--${props.size}`,
  { 'btn--block': props.block, 'is-loading': props.loading }
])
</script>

<template>
  <NuxtLink v-if="to" :to="to" :class="classes" @click="$emit('click', $event)">
    <slot />
  </NuxtLink>
  <button v-else :type="type" :class="classes" :disabled="disabled || loading" :aria-busy="loading || undefined" @click="$emit('click', $event)">
    <span class="btn__content"><slot /></span>
  </button>
</template>

<style scoped>
.btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 0 24px;
  border: 0.8px solid transparent;
  border-radius: 0;
  font-weight: 500;
  text-decoration: none;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.btn--sm {
  height: 36px;
  padding: 0 18px;
  font-size: 12px;
  font-weight: 600;
}

.btn--md {
  height: 46px;
  font-size: 16px;
}

.btn--lg {
  height: 50px;
  font-size: 16px;
}

.btn--block {
  width: 100%;
}

.btn--primary {
  color: var(--c-btn-text);
  background: var(--c-btn);
  border-color: var(--c-btn);
}

.btn--primary:hover:not(:disabled) {
  background: var(--c-btn-hover);
}

.btn--secondary {
  color: var(--c-text);
  background: var(--c-bg);
  border-color: var(--c-text);
}

.btn--secondary:hover:not(:disabled) {
  color: var(--c-btn-text);
  background: var(--c-btn);
}

.btn--outline {
  color: var(--c-text);
  background: transparent;
  border-color: var(--c-line);
}

.btn--light {
  color: var(--c-dark);
  background: #fff;
  border-color: #fff;
}

.btn--link {
  height: auto;
  padding: 0;
  color: inherit;
  background: none;
  font-size: inherit;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.btn__content {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.is-loading .btn__content {
  visibility: hidden;
}

.is-loading::after {
  content: '';
  position: absolute;
  width: 18px;
  height: 18px;
  border: 2px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}
</style>
