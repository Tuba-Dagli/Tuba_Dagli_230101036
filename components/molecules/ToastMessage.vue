<script setup lang="ts">
// Molecule: tek bildirim
import type { Toast } from '~/types'

defineProps<{ toast: Toast }>()
defineEmits<{ dismiss: [] }>()
</script>

<template>
  <div class="toast" :class="`toast--${toast.type}`" role="status">
    <AppIcon :name="toast.type === 'error' ? 'info' : 'check'" :size="18" />
    <p class="toast__message">{{ toast.message }}</p>
    <NuxtLink v-if="toast.action" :to="toast.action.to" class="toast__action" @click="$emit('dismiss')">{{ toast.action.label }}</NuxtLink>
    <button type="button" class="toast__close" aria-label="Bildirimi kapat" @click="$emit('dismiss')">
      <AppIcon name="close" :size="16" />
    </button>
  </div>
</template>

<style scoped>
.toast {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 280px;
  max-width: 420px;
  padding: 12px 12px 12px 16px;
  color: #fff;
  background: var(--c-dark);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
  font-size: 14px;
}

.toast--error {
  background: var(--c-sale);
}

.toast__message {
  flex: 1;
  line-height: 20px;
}

.toast__action {
  color: #fff;
  font-weight: 600;
  white-space: nowrap;
}

.toast__close {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  padding: 0;
  color: #fff;
  background: none;
  border: 0;
}
</style>
