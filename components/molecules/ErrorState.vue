<script setup lang="ts">
// Molecule: veri çekme hatası ekranı (tekrar dene)
withDefaults(defineProps<{ title?: string; message: string }>(), { title: 'İçerik yüklenemedi' })
defineEmits<{ retry: [] }>()
</script>

<template>
  <div class="error-state" role="alert">
    <AppIcon name="info" :size="36" />
    <p class="error-state__title">{{ title }}</p>
    <p class="error-state__message">{{ message }}</p>
    <AppButton variant="secondary" size="sm" @click="$emit('retry')">Tekrar dene</AppButton>
  </div>
</template>

<style scoped>
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 48px 16px;
  color: var(--c-text);
  text-align: center;
}

.error-state__title {
  font-size: 18px;
  font-weight: 500;
}

.error-state__message {
  max-width: 520px;
  color: var(--c-muted);
  font-size: 14px;
}
</style>
