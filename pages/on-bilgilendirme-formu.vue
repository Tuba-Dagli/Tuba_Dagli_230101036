<script setup lang="ts">
// Sözleşme sayfası (SSG — build sırasında üretilir). Orijinal sitedeki düzen: solda Kullanıcı Sözleşmeleri menüsü, sağda metin.
// Aynı metin /sozlesmeler/on-bilgilendirme-formu adresinde de açılır. Metin: content/agreements.json (scripts/veri-aktar.mjs ile üretilir)
import { AGREEMENTS } from '~/content/agreements'

const page = AGREEMENTS.pages['on-bilgilendirme-formu']
const label = AGREEMENTS.nav.find((item) => item.slug === 'on-bilgilendirme-formu')?.label ?? 'Kullanıcı Sözleşmeleri'
usePageSeo({ title: page?.title ?? label, description: `${label}: Vans kullanıcı sözleşmeleri.`, type: 'article' })
</script>

<template>
  <AgreementsView slug="on-bilgilendirme-formu" />
</template>
