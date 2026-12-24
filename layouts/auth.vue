<script setup lang="ts">
// Kimlik düzeni (giriş, kayıt, parola sıfırlama): orijinaldeki gibi site başlığı ve footer arasında ortalanmış form
</script>

<template>
  <div class="auth-layout">
    <a href="#main" class="skip-link">İçeriğe geç</a>
    <AnnouncementBar />
    <SiteHeader />
    <main id="main" class="auth-layout__main" tabindex="-1">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
.auth-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--c-bg);
}

.auth-layout__main {
  display: flex;
  flex: 1;
  justify-content: center;
  padding: 0 16px;
  outline: none;
}
</style>
