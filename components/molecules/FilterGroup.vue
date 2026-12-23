<script setup lang="ts">
// Molecule: açılır-kapanır filtre bölümü (başlık + ok, orijinal sitedeki gibi)
withDefaults(defineProps<{ title: string; count?: number }>(), { count: 0 })
const open = defineModel<boolean>('open', { default: true })
</script>

<template>
  <section class="filter-group">
    <button type="button" class="filter-group__head" :aria-expanded="open" @click="open = !open">
      <span>{{ title }}<span v-if="count" class="filter-group__count"> ({{ count }})</span></span>
      <AppIcon :name="open ? 'chevron-up' : 'chevron-down'" :size="20" />
    </button>
    <div v-show="open" class="filter-group__body"><slot /></div>
  </section>
</template>

<style scoped>
.filter-group {
  border-bottom: 1px solid var(--c-line);
}

.filter-group__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  padding: 18px 0;
  color: var(--c-text);
  background: none;
  border: 0;
  font-size: 16px;
  font-weight: 600;
  text-align: left;
}

.filter-group__count {
  color: var(--c-muted);
  font-weight: 400;
}

.filter-group__body {
  padding: 0 0 16px;
}
</style>
