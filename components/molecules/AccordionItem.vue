<script setup lang="ts">
// Molecule: akordeon satırı (ürün açıklaması, SSS, footer bölümleri)
withDefaults(defineProps<{ title: string; dark?: boolean }>(), { dark: false })
const open = defineModel<boolean>('open', { default: false })
const id = useId()
</script>

<template>
  <div class="accordion" :class="{ 'accordion--dark': dark }">
    <button :id="`${id}-btn`" type="button" class="accordion__head" :aria-expanded="open" :aria-controls="`${id}-panel`" @click="open = !open">
      <span>{{ title }}</span>
      <AppIcon name="chevron-down" :size="22" class="accordion__icon" :class="{ 'is-open': open }" />
    </button>
    <div v-show="open" :id="`${id}-panel`" class="accordion__panel" role="region" :aria-labelledby="`${id}-btn`">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.accordion {
  border-bottom: 1px solid var(--c-line);
}

.accordion__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 48px;
  padding: 16px 0;
  color: inherit;
  background: none;
  border: 0;
  font-size: 16px;
  font-weight: 600;
  text-align: left;
}

.accordion__icon {
  flex: none;
  transition: transform 0.2s ease;
}

.accordion__icon.is-open {
  transform: rotate(180deg);
}

.accordion__panel {
  padding: 0 0 16px;
  font-size: 16px;
  line-height: 24px;
}

.accordion--dark {
  border-color: #f3f3f3;
}
</style>
