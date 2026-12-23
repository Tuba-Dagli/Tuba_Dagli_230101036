<script setup lang="ts">
// Organism: beden tablosu modalı (genel ölçü tablosu; değerler örnektir)
const ui = useUiStore()
const open = computed(() => ui.activeModal === 'sizeGuide')
const tab = ref<'ayakkabi' | 'giyim'>('ayakkabi')

const SHOES = ADULT_SHOES.rows
const CLOTHES = ADULT_CLOTHES.rows
</script>

<template>
  <BaseModal :open="open" title="Beden Tablosu" width="620px" @close="ui.closeModal()">
    <div class="size-guide__tabs" role="tablist">
      <button type="button" role="tab" :aria-selected="tab === 'ayakkabi'" :class="{ 'is-active': tab === 'ayakkabi' }" @click="tab = 'ayakkabi'">Ayakkabı</button>
      <button type="button" role="tab" :aria-selected="tab === 'giyim'" :class="{ 'is-active': tab === 'giyim' }" @click="tab = 'giyim'">Giyim</button>
    </div>
    <table v-if="tab === 'ayakkabi'" class="size-guide__table">
      <thead>
        <tr><th>EU</th><th>UK</th><th>US</th><th>Ayak boyu (cm)</th></tr>
      </thead>
      <tbody>
        <tr v-for="row in SHOES" :key="row[0]"><td v-for="cell in row" :key="cell">{{ cell }}</td></tr>
      </tbody>
    </table>
    <table v-else class="size-guide__table">
      <thead>
        <tr><th>Beden</th><th>Göğüs (cm)</th><th>Bel (cm)</th><th>Kalça (cm)</th></tr>
      </thead>
      <tbody>
        <tr v-for="row in CLOTHES" :key="row[0]"><td v-for="cell in row" :key="cell">{{ cell }}</td></tr>
      </tbody>
    </table>
    <p class="size-guide__note">
      Ayak boyunu topuktan en uzun parmağın ucuna kadar ölç. İki beden arasında kalırsan büyük olanı seçmeni öneririz.
      <NuxtLink to="/beden-tablosu" @click="ui.closeModal()">Tüm beden tabloları</NuxtLink>
    </p>
  </BaseModal>
</template>

<style scoped>
.size-guide__tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.size-guide__tabs button {
  padding: 8px 16px;
  background: var(--c-bg);
  border: 0.8px solid var(--c-line);
  font-size: 14px;
}

.size-guide__tabs button.is-active {
  color: #fff;
  background: var(--c-dark);
  border-color: var(--c-text);
}

.size-guide__table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  text-align: center;
}

.size-guide__table th,
.size-guide__table td {
  padding: 8px;
  border-bottom: 1px solid var(--c-line);
}

.size-guide__table th {
  background: var(--c-surface-2);
  font-weight: 600;
}

.size-guide__note {
  margin-top: 16px;
  color: var(--c-muted);
  font-size: 13px;
  line-height: 19px;
}
</style>
