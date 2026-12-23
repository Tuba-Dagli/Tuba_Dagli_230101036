<script setup lang="ts">
// Molecule: tek bildirim — orijinal sitedeki gibi sağ üstte; başarıda yeşil kutu,
// solda daire içinde onay simgesi, kalın mesaj, altında altı çizili bağlantı, sağda kapatma.
import type { Toast } from '~/types'

defineProps<{ toast: Toast }>()
defineEmits<{ dismiss: [] }>()
</script>

<template>
  <div class="toast" :class="`toast--${toast.type}`" role="status">
    <span class="toast__icon" aria-hidden="true"><AppIcon :name="toast.type === 'error' ? 'info' : 'check'" :size="16" /></span>
    <div class="toast__text">
      <p class="toast__message">{{ toast.message }}<span v-if="toast.detail" class="visually-hidden">: {{ toast.detail }}</span></p>
      <NuxtLink v-if="toast.action" :to="toast.action.to" class="toast__action" @click="$emit('dismiss')">{{ toast.action.label }}</NuxtLink>
    </div>
    <button type="button" class="toast__close" aria-label="Bildirimi kapat" @click="$emit('dismiss')">
      <AppIcon name="close" :size="18" />
    </button>
  </div>
</template>

<style scoped>
.toast {
  display: flex;
  align-items: center;
  gap: 14px;
  width: min(440px, calc(100vw - 24px));
  padding: 16px 16px 16px 22px;
  color: #fff;
  background: #262424;
  border-radius: 6px;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.18);
  font-size: 16px;
}

.toast--success {
  background: #4f8a5b;
}

.toast--error {
  background: var(--c-sale-bg);
}

.toast__icon {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border: 1.5px solid currentColor;
  border-radius: 50%;
  flex-shrink: 0;
}

.toast__text {
  display: grid;
  flex: 1;
  gap: 6px;
}

.toast__message {
  font-weight: 600;
  line-height: 22px;
}

.toast__action {
  justify-self: start;
  color: #fff;
  font-weight: 600;
  text-decoration: underline;
  text-underline-offset: 3px;
}

.toast__close {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  color: #fff;
  background: none;
  border: 0;
}
</style>
