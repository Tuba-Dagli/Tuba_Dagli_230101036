<script setup lang="ts">
// Uygulama kabuğu: yükleme çubuğu, düzen (layout) + sayfa ve tüm sayfalarda ortak katmanlar.
useHead({
  titleTemplate: (title?: string) => (title ? `${title} • VANS Klon` : 'VANS Klon')
})
</script>

<template>
  <NuxtLoadingIndicator color="#262424" :height="3" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <AppOverlays />
</template>
