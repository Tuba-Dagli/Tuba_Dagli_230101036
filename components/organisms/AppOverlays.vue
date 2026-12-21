<script setup lang="ts">
// Organism: tüm sayfalarda ortak katmanlar — ana menü, arama, mini sepet, hızlı bakış, modallar,
// bildirimler ve çerez onayı. app.vue ve error.vue tarafından kullanılır.
</script>

<template>
  <MainMenu />
  <SearchDrawer />
  <MiniCart />
  <QuickViewDrawer />
  <LoginModal />
  <AddressModal />
  <SizeGuideModal />
  <ToastContainer />
  <CookieBanner />
</template>
