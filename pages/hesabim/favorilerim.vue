<script setup lang="ts">
// Hesap › Favorilerim (CSR): Firestore "favorites/{uid}" ile eşitlenen liste
useSeoMeta({ title: 'Favorilerim', robots: 'noindex' })
</script>

<template>
  <section>
    <AppHeading :level="1" variant="page" class="title">Favorilerim</AppHeading>
    <FavoritesList />
  </section>
</template>

<style scoped>
.title {
  margin-bottom: 20px;
}
</style>
