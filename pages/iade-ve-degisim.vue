<script setup lang="ts">
// Bilgi tabanı sayfası (SSG — build sırasında üretilir). Orijinal sitedeki düzen: solda bilgi tabanı menüsü, sağda içerik.
// Aynı içerik /bilgi/iade-politikasi adresinde de açılır. Metin: content/help-center.json (scripts/veri-aktar.mjs ile üretilir)
import { labelOf } from '~/content/help-center'

usePageSeo({
  title: labelOf('iade-politikasi') ?? 'Bilgi tabanı',
  description: 'Vans bilgi tabanı: sipariş, ödeme, teslimat, iade, beden tabloları ve kampanyalar.',
  type: 'article'
})
</script>

<template>
  <HelpCenterView slug="iade-politikasi" />
</template>
