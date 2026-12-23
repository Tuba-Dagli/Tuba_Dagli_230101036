<script setup lang="ts">
// Hesap › İadeler (CSR): demo projede iade talebi oluşturulmaz, orijinaldeki boş durum gösterilir
useSeoMeta({ title: 'İadeler', robots: 'noindex' })
</script>

<template>
  <section>
    <h1 class="account-title">İadeler</h1>
    <p class="account-text returns__empty">Şu anda aktif bir iade talebiniz bulunmuyor.</p>
  </section>
</template>

<style scoped>
.returns__empty {
  padding: 24px;
  color: var(--c-muted-2);
}
</style>
