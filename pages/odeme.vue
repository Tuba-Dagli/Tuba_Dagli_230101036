<script setup lang="ts">
// Ödeme akışının üst sayfası (CSR, iç içe rota): adres → kargo → kart alt sayfalarını taşır.
// Giriş zorunludur, sepet boşsa sepete döner, adımlar sırayla ilerler.
definePageMeta({
  layout: 'checkout',
  middleware: ['auth', 'cart-not-empty', 'checkout-step']
})
useSeoMeta({ title: 'Ödeme', robots: 'noindex' })
</script>

<template>
  <div class="checkout">
    <NuxtPage />
  </div>
</template>
