<script setup lang="ts">
// Molecule: "X üründen Y ürün gösteriliyor" bilgisi, ilerleme çubuğu ve "Daha Fazla Göster" düğmesi (hedef sitedeki sayfalama biçimi)
const props = withDefaults(defineProps<{ shown: number; total: number; loading?: boolean }>(), { loading: false })
defineEmits<{ more: [] }>()
const percent = computed(() => (props.total ? Math.min(100, Math.round((props.shown / props.total) * 100)) : 0))
</script>

<template>
  <div v-if="total" class="more">
    <p class="more__text" aria-live="polite">{{ total }} Üründen {{ shown }} Ürün Gösteriliyor</p>
    <div class="more__bar" aria-hidden="true"><span :style="{ width: `${percent}%` }"></span></div>
    <AppButton v-if="shown < total" variant="outline" :loading="loading" @click="$emit('more')">Daha Fazla Göster</AppButton>
  </div>
</template>

<style scoped>
.more {
  display: grid;
  justify-items: center;
  gap: 14px;
  margin: 40px auto 0;
  max-width: 320px;
  text-align: center;
}

.more__text {
  font-size: 14px;
}

.more__bar {
  width: 100%;
  height: 2px;
  background: var(--c-line);
}

.more__bar span {
  display: block;
  height: 100%;
  background: var(--c-ink);
  transition: width 0.3s ease;
}
</style>
