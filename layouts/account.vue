<script setup lang="ts">
// Hesap düzeni: varsayılan başlık/footer + solda hesap menüsü
</script>

<template>
  <div class="layout">
    <a href="#main" class="skip-link">İçeriğe geç</a>
    <AnnouncementBar />
    <SiteHeader />
    <div class="account container">
      <AccountSidebar class="account__nav" />
      <main id="main" class="account__main" tabindex="-1">
        <slot />
      </main>
    </div>
    <SiteFooter />
  </div>
</template>

<style scoped>
.layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.account {
  display: grid;
  flex: 1;
  grid-template-columns: 240px minmax(0, 1fr);
  gap: 48px;
  width: 100%;
  padding-top: 32px;
  padding-bottom: 64px;
}

.account__main {
  min-width: 0;
  outline: none;
}

@media (max-width: 1023px) {
  .account {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
    padding-top: 16px;
  }
}
</style>
