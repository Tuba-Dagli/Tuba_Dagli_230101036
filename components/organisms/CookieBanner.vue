<script setup lang="ts">
// Organism: çerez onayı (tercih tarayıcıda saklanır; analiz çerezi kullanılmaz)
const ui = useUiStore()
</script>

<template>
  <Transition name="fade">
    <section v-if="ui.cookieConsent === null" class="cookie" role="dialog" aria-label="Çerez tercihleri">
      <p class="cookie__text">
        Sitemizde yalnızca alışveriş deneyimin için gerekli çerezleri (sepet, favoriler, oturum) kullanıyoruz.
        Ayrıntılar için <NuxtLink to="/cerez-politikasi">Çerez Politikası</NuxtLink>'nı inceleyebilirsin.
      </p>
      <div class="cookie__actions">
        <AppButton variant="outline" size="sm" @click="ui.setConsent('rejected')">Yalnızca gerekli</AppButton>
        <AppButton size="sm" @click="ui.setConsent('accepted')">Kabul et</AppButton>
      </div>
    </section>
  </Transition>
</template>

<style scoped>
.cookie {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: calc(var(--z-toast) - 1);
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: min(420px, calc(100vw - 24px));
  padding: 20px;
  background: var(--c-bg);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.18);
}

.cookie__text {
  font-size: 13px;
  line-height: 19px;
}

.cookie__text a {
  color: var(--c-text);
  font-weight: 600;
}

.cookie__actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

@media (max-width: 767px) {
  .cookie {
    right: 12px;
    bottom: 12px;
    left: 12px;
    width: auto;
  }
}
</style>
