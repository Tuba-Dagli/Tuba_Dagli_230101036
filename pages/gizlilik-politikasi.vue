<script setup lang="ts">
// Sözleşme sayfası (SSG — build sırasında üretilir). Hedef sitedeki gibi solda sözleşmeler menüsü, sağda metin.
// Metin: content/static-pages.ts
import { getStaticPage } from '~/content/static-pages'

const page = getStaticPage('gizlilik-politikasi')
usePageSeo({ title: page.title, description: page.description, type: 'article' })
</script>

<template>
  <InfoPageShell group="sozlesme" :title="page.title" :lead="page.description">
    <StaticContent :page="page" variant="plain" />
  </InfoPageShell>
</template>
