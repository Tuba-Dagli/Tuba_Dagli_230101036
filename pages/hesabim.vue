<script setup lang="ts">
// Hesabım üst sayfası (CSR, iç içe rota): profil, siparişler, adresler, favoriler, yorumlar
definePageMeta({ layout: 'account', middleware: ['auth'] })
useSeoMeta({ title: 'Hesabım', robots: 'noindex' })
</script>

<template>
  <div class="account-page">
    <NuxtPage />
  </div>
</template>
