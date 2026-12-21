<script setup lang="ts">
// Hakkımızda (SSG — build sırasında üretilir): ilk ödevdeki Vans "Off The Wall" hikâyesi, yıl yıl.
// Metin ve görseller: content/about.json (ilk ödevden aktarılır)
import { ABOUT, aboutImg } from '~/content/about'

usePageSeo({
  title: ABOUT.title,
  description: 'Off The Wall - Since 1966: Vans’ın 1966’dan bugüne yıl yıl hikâyesi.',
  type: 'article',
  image: aboutImg('vans-logo-2.webp')
})
</script>

<template>
  <AboutView />
</template>
