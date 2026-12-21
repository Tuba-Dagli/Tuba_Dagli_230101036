<script setup lang="ts">
// Varsayılan şablon (template): duyuru şeridi + başlık + içerik (slot) + footer.
// Ana sayfada başlık kahraman görselinin üstünde şeffaf durur ve duyuru şeridi gösterilmez.
const route = useRoute()
const overlay = computed(() => route.path === '/')
</script>

<template>
  <div class="layout">
    <a href="#main" class="skip-link">İçeriğe geç</a>
    <AnnouncementBar v-if="!overlay" />
    <SiteHeader :overlay="overlay" />
    <main id="main" class="layout__main" tabindex="-1">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.layout__main {
  flex: 1;
  outline: none;
}
</style>
