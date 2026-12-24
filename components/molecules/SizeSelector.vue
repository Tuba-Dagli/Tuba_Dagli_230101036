<script setup lang="ts">
// Molecule: ürün sayfasındaki "Beden Seç" kutusu. Orijinaldeki gibi tıklanınca beden listesi yandan açılır (SizeList).
const props = withDefaults(defineProps<{ selected?: string; invalid?: boolean; id?: string }>(), { selected: '', invalid: false, id: undefined })
defineEmits<{ open: [] }>()

const text = computed(() => props.selected || 'Beden Seç')
</script>

<template>
  <button :id="id" type="button" class="size-box" :class="{ 'is-invalid': invalid, 'is-empty': !selected }" aria-haspopup="dialog" @click="$emit('open')">
    <span class="size-box__label">Beden: </span>{{ text }}
    <AppIcon name="chevron-down" :size="20" />
  </button>
</template>

<style scoped>
.size-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  height: 50px;
  padding: 0 14px 0 12px;
  color: var(--c-ink);
  background: var(--c-bg);
  border: 1px solid var(--c-muted);
  border-radius: 2px;
  font-size: 16px;
}

.size-box.is-empty {
  color: var(--c-muted-2);
}

.size-box.is-invalid {
  border-color: var(--c-sale);
}

.size-box__label {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}
</style>
