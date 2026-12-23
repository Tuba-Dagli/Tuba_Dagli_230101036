<script setup lang="ts">
// Molecule: arama kutusu (simge + giriş + temizle); "line" alt çizgili (arama sayfası), "box" gri kutu (arama paneli)
withDefaults(defineProps<{ placeholder?: string; loading?: boolean; inputId?: string; variant?: 'line' | 'box' }>(), {
  placeholder: 'Ürün, kategori veya seri ara',
  loading: false,
  inputId: 'site-search',
  variant: 'line'
})

const query = defineModel<string>({ default: '' })
const emit = defineEmits<{ submit: [query: string]; clear: [] }>()
const input = ref<HTMLInputElement | null>(null)

function clear(): void {
  query.value = ''
  emit('clear')
  input.value?.focus()
}

defineExpose({ focus: () => input.value?.focus() })
</script>

<template>
  <form class="search" :class="`search--${variant}`" role="search" @submit.prevent="emit('submit', query.trim())">
    <AppIcon name="search" :size="22" />
    <label class="visually-hidden" :for="inputId">Ara</label>
    <input :id="inputId" ref="input" v-model="query" type="search" :placeholder="placeholder" autocomplete="off" enterkeyhint="search" />
    <AppSpinner v-if="loading" :size="18" />
    <button v-else-if="query" type="button" class="search__clear" aria-label="Aramayı temizle" @click="clear">
      <AppIcon name="close" :size="18" />
    </button>
  </form>
</template>

<style scoped>
.search {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 48px;
}

.search--line {
  border-bottom: 1px solid var(--c-text);
}

.search--box {
  height: 56px;
  padding: 0 16px;
  background: var(--c-surface-2);
}

input {
  flex: 1;
  min-width: 0;
  height: 100%;
  background: none;
  border: 0;
  font-size: 16px;
  outline: none;
}

input::-webkit-search-cancel-button {
  display: none;
}

.search__clear {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  padding: 0;
  background: none;
  border: 0;
}
</style>
