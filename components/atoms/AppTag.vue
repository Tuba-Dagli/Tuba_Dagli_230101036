<script setup lang="ts">
// Atom: kaldırılabilir etiket (seçili filtreler)
withDefaults(defineProps<{ label: string; removable?: boolean }>(), { removable: true })
defineEmits<{ remove: [] }>()
</script>

<template>
  <span class="tag">
    {{ label }}
    <button v-if="removable" type="button" class="tag__remove" :aria-label="`${label} filtresini kaldır`" @click="$emit('remove')">×</button>
  </span>
</template>

<style scoped>
.tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 4px 0 12px;
  background: var(--c-surface-2);
  font-size: 13px;
}

.tag__remove {
  width: 22px;
  height: 22px;
  padding: 0;
  background: none;
  border: 0;
  font-size: 18px;
  line-height: 1;
}
</style>
