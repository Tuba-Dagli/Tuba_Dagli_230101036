<script setup lang="ts">
// Molecule: ortalanmış modal pencere kabuğu (giriş, adres, beden tablosu)
const props = withDefaults(defineProps<{ open: boolean; title: string; width?: string }>(), { width: '520px' })
const emit = defineEmits<{ close: [] }>()

const onKey = (event: KeyboardEvent): void => {
  if (event.key === 'Escape' && props.open) emit('close')
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Transition name="fade">
    <div v-if="open" class="modal" @click.self="emit('close')">
      <section class="modal__panel" :style="{ width: `min(${width}, calc(100vw - 32px))` }" role="dialog" aria-modal="true" :aria-label="title">
        <header class="modal__head">
          <h2 class="modal__title">{{ title }}</h2>
          <button type="button" class="modal__close" aria-label="Kapat" @click="emit('close')"><AppIcon name="close" /></button>
        </header>
        <div class="modal__body"><slot /></div>
      </section>
    </div>
  </Transition>
</template>

<style scoped>
.modal {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.45);
}

.modal__panel {
  max-height: calc(100vh - 32px);
  overflow-y: auto;
  background: var(--c-bg);
}

.modal__head {
  position: sticky;
  top: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px 12px;
  background: var(--c-bg);
}

.modal__title {
  font-size: 20px;
  font-weight: 500;
}

.modal__close {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  background: none;
  border: 0;
}

.modal__body {
  padding: 0 24px 24px;
}
</style>
