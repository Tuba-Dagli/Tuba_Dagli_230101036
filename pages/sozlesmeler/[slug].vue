<script setup lang="ts">
// Kullanıcı Sözleşmeleri (SSG): ilk ödevdeki #/sozlesmeler/<sayfa> görünümü.
// Bilinmeyen sayfa adı KVKK Aydınlatma Metni'ni açar. Metin: content/agreements.json
import { AGREEMENTS, resolveAgreementSlug } from '~/content/agreements'

const route = useRoute()
const slug = computed(() => resolveAgreementSlug(String(route.params.slug)))
const label = computed(() => AGREEMENTS.nav.find((item) => item.slug === slug.value)?.label ?? 'Kullanıcı Sözleşmeleri')

usePageSeo(() => ({ title: label.value, description: `${label.value}: Vans kullanıcı sözleşmeleri.`, type: 'article' }))
</script>

<template>
  <AgreementsView :slug="slug" />
</template>
