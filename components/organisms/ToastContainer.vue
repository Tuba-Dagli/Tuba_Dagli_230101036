<script setup lang="ts">
// Organism: bildirim yığını (ui store'daki toast listesi), orijinal sitedeki gibi sağ üstte
const ui = useUiStore()
</script>

<template>
  <div class="toasts" aria-live="polite">
    <TransitionGroup name="toast">
      <ToastMessage v-for="toast in ui.toasts" :key="toast.id" :toast="toast" @dismiss="ui.dismissToast(toast.id)" />
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toasts {
  position: fixed;
  top: 64px;
  right: 16px;
  z-index: var(--z-toast);
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  pointer-events: none;
}

.toasts > * {
  pointer-events: auto;
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(24px);
}

@media (max-width: 767px) {
  .toasts {
    top: 56px;
    right: 12px;
    left: 12px;
    align-items: stretch;
  }
}
</style>
