<script setup lang="ts">
// Bilgi tabanı (SSG): orijinal sitedeki bilgi tabanı sayfaları — iletişim, kampanya, beden tabloları, SSS ve İşlem Rehberi.
// Bilinmeyen sayfa adı iletişim sayfasını açar. Metin: content/help-center.json
import { labelOf, resolveHelpSlug } from '~/content/help-center'

const route = useRoute()
const slug = computed(() => resolveHelpSlug(String(route.params.slug)))

usePageSeo(() => ({
  title: labelOf(slug.value) ?? 'Bilgi tabanı',
  description: 'Vans bilgi tabanı: sipariş, ödeme, teslimat, iade, beden tabloları ve kampanyalar.',
  type: 'article'
}))
</script>

<template>
  <HelpCenterView :slug="slug" />
</template>
