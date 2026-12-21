<script setup lang="ts">
// Eşleşmeyen tüm adresler: 404 hata sayfası
throw createError({ statusCode: 404, statusMessage: 'Sayfa bulunamadı', fatal: true })
</script>

<template>
  <div></div>
</template>
