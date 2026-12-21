<script setup lang="ts">
// Molecule: boş durum ekranı
import type { IconName } from '~/types'

withDefaults(defineProps<{ title: string; text?: string; icon?: IconName }>(), { text: '', icon: 'info' })
</script>

<template>
  <div class="empty">
    <AppIcon :name="icon" :size="40" />
    <p class="empty__title">{{ title }}</p>
    <p v-if="text" class="empty__text">{{ text }}</p>
    <div v-if="$slots.default" class="empty__actions"><slot /></div>
  </div>
</template>

<style scoped>
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 56px 16px;
  text-align: center;
}

.empty__title {
  font-size: 20px;
  font-weight: 500;
}

.empty__text {
  max-width: 460px;
  color: var(--c-muted);
  font-size: 14px;
  line-height: 20px;
}

.empty__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin-top: 8px;
}
</style>
