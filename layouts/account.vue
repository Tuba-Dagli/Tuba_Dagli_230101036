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
  grid-template-columns: clamp(240px, 22.3vw, 342px) minmax(0, 1fr);
  gap: 44px;
  align-items: start;
  width: 100%;
  padding: 16px clamp(24px, 5.2vw, 80px) 0;
}

.account__main {
  min-width: 0;
  padding-bottom: 80px;
  outline: none;
}

@media (max-width: 1023px) {
  .account {
    grid-template-columns: minmax(0, 1fr);
    gap: 0;
    padding: 16px var(--page-pad) 0;
  }

  .account__main {
    padding-bottom: 48px;
  }
}
</style>
