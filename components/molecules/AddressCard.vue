<script setup lang="ts">
// Molecule: adres kartı (seçilebilir, düzenlenebilir)
import type { Address } from '~/types'

const props = withDefaults(defineProps<{ address: Address; selectable?: boolean; selected?: boolean; editable?: boolean }>(), {
  selectable: false,
  selected: false,
  editable: true
})
defineEmits<{ select: []; edit: []; remove: [] }>()

const region = computed(() => addressRegion(props.address))
const phone = computed(() => formatPhone(props.address.phone))
</script>

<template>
  <article class="address" :class="{ 'is-selected': selected, 'is-selectable': selectable }" @click="selectable && $emit('select')">
    <header class="address__head">
      <strong>{{ address.title }}</strong>
      <AppBadge v-if="address.isDefault" text="Varsayılan" tone="muted" />
    </header>
    <p>{{ address.firstName }} {{ address.lastName }}</p>
    <p>{{ address.line }}</p>
    <p>{{ region }} {{ address.postalCode }}</p>
    <p>{{ phone }}</p>
    <footer v-if="editable" class="address__actions">
      <button type="button" @click.stop="$emit('edit')"><AppIcon name="edit" :size="16" /> Düzenle</button>
      <button type="button" @click.stop="$emit('remove')"><AppIcon name="trash" :size="16" /> Sil</button>
    </footer>
  </article>
</template>

<style scoped>
.address {
  padding: 16px;
  border: 0.8px solid var(--c-line);
  font-size: 14px;
  line-height: 20px;
}

.address.is-selectable {
  cursor: pointer;
}

.address.is-selected {
  border-color: var(--c-dark);
  box-shadow: inset 0 0 0 1px var(--c-dark);
}

.address__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.address p {
  color: var(--c-muted-2);
}

.address__actions {
  display: flex;
  gap: 16px;
  margin-top: 12px;
}

.address__actions button {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 0;
  background: none;
  border: 0;
  font-size: 13px;
  text-decoration: underline;
}
</style>
