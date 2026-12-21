<script setup lang="ts">
// Uygulama kabuğu: yükleme çubuğu, düzen (layout) + sayfa ve tüm sayfalarda ortak katmanlar.
// Sekme başlığı orijinal sitedeki biçimde: ana sayfada "Vans Türkiye • …", diğer sayfalarda "… • Vans Türkiye"
const route = useRoute()
useHead({
  titleTemplate: (title?: string) => {
    if (!title) return SITE_NAME
    return route.path === '/' ? `${SITE_NAME} • ${title}` : `${title} • ${SITE_NAME}`
  }
})
</script>

<template>
  <NuxtLoadingIndicator color="#262424" :height="3" />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
  <AppOverlays />
</template>
