<script setup lang="ts">
// Favoriler (CSR): giriş yapmadan da kullanılabilir; giriş yapılınca hesapla eşitlenir
const auth = useAuthStore()
const ui = useUiStore()
useSeoMeta({ title: 'Favorilerim', robots: 'noindex' })
</script>

<template>
  <section class="page-section">
    <Breadcrumb :items="[{ label: 'Ana Sayfa', to: '/' }, { label: 'Favorilerim' }]" />
    <AppHeading :level="1" variant="page" class="fav__title">Favorilerim</AppHeading>
    <p v-if="!auth.isLoggedIn" class="fav__hint">
      Favorilerin bu tarayıcıda saklanıyor.
      <button type="button" @click="ui.openModal('login')">Giriş yap</button>, tüm cihazlarında gör.
    </p>
    <FavoritesList />
  </section>
</template>

<style scoped>
.fav__title {
  margin: 8px 0 12px;
}

.fav__hint {
  margin-bottom: 20px;
  padding: 12px 16px;
  background: var(--c-surface);
  font-size: 14px;
}

.fav__hint button {
  padding: 0;
  background: none;
  border: 0;
  font-weight: 600;
  text-decoration: underline;
}
</style>
