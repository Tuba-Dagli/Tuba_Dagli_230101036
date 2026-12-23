<script setup lang="ts">
// Molecule: yan çekmece kabuğu (mini sepet, menü, arama, hızlı bakış, mobil filtre)
const props = withDefaults(defineProps<{ open: boolean; title?: string; label?: string; side?: 'left' | 'right'; width?: string }>(), {
  title: '',
  label: '',
  side: 'right',
  width: '400px'
})
const emit = defineEmits<{ close: [] }>()

const onKey = (event: KeyboardEvent): void => {
  if (event.key === 'Escape' && props.open) emit('close')
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <Transition name="fade">
    <div v-if="open" class="drawer-overlay" aria-hidden="true" @click="emit('close')"></div>
  </Transition>
  <Transition :name="side === 'left' ? 'drawer-left' : 'drawer-right'">
    <aside
      v-if="open"
      class="drawer"
      :class="`drawer--${side}`"
      :style="{ width: `min(${width}, 100vw)` }"
      role="dialog"
      aria-modal="true"
      :aria-label="title || label || 'Panel'"
    >
      <header v-if="title || $slots.header" class="drawer__head">
        <slot name="header"><h2 class="drawer__title">{{ title }}</h2></slot>
        <button type="button" class="drawer__close" aria-label="Kapat" @click="emit('close')"><AppIcon name="close" /></button>
      </header>
      <div class="drawer__body"><slot /></div>
      <footer v-if="$slots.footer" class="drawer__foot"><slot name="footer" /></footer>
    </aside>
  </Transition>
</template>

<style scoped>
.drawer-overlay {
  position: fixed;
  inset: 0;
  z-index: var(--z-drawer);
  background: rgba(0, 0, 0, 0.4);
}

.drawer {
  position: fixed;
  top: 0;
  bottom: 0;
  z-index: calc(var(--z-drawer) + 1);
  display: flex;
  flex-direction: column;
  background: var(--c-bg);
  box-shadow: var(--shadow-drawer);
}

.drawer--right {
  right: 0;
}

.drawer--left {
  left: 0;
}

.drawer__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 24px;
}

.drawer__title {
  color: var(--c-ink);
  font-size: 20px;
  font-weight: 500;
  line-height: 26px;
}

.drawer__close {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  background: none;
  border: 0;
}

.drawer__body {
  flex: 1;
  overflow-y: auto;
}

.drawer__foot {
  padding: 16px 24px 24px;
  border-top: 1px solid var(--c-line);
}
</style>
