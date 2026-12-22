<script setup lang="ts">
// Hesap › Favorilerim (CSR): Firestore "favorites/{uid}" ile eşitlenen liste
useSeoMeta({ title: 'Favorilerim', robots: 'noindex' })
</script>

<template>
  <section>
    <h1 class="account-title">Favorilerim</h1>
    <FavoritesList />
  </section>
</template>
