<script setup lang="ts">
// Organism: çerez bildirimi — orijinaldeki gibi ekranın altında tam genişlikte şerit ve üç düğme.
// Tercih tarayıcıda saklanır; analiz ya da reklam çerezi kullanılmaz.
const ui = useUiStore()
const showSettings = ref(false)
const required = ref(true)
</script>

<template>
  <Transition name="fade">
    <section v-if="ui.cookieConsent === null" class="cookie" role="dialog" aria-label="Çerez Bilgilendirmesi">
      <div class="cookie__body">
        <h2 class="cookie__title">Çerez Bilgilendirmesi</h2>
        <p class="cookie__text">
          Sitemizde yalnızca alışveriş deneyimin için gerekli çerezleri (sepet, favoriler, oturum) kullanıyoruz.
          Ayrıntılar için <NuxtLink to="/cerez-politikasi">Çerez Politikası</NuxtLink>'nı inceleyebilirsin.
        </p>
        <div v-if="showSettings" class="cookie__settings">
          <AppCheckbox v-model="required" disabled>Zorunlu çerezler (her zaman açık)</AppCheckbox>
          <p>Analiz ve reklam çerezi kullanılmadığı için kapatılacak başka çerez yoktur.</p>
        </div>
      </div>
      <div class="cookie__actions">
        <AppButton block @click="ui.setConsent('accepted')">Tümünü Kabul Et</AppButton>
        <AppButton block @click="ui.setConsent('rejected')">Tümünü Reddet</AppButton>
        <AppButton block :aria-expanded="showSettings" @click="showSettings = !showSettings">Çerez Ayarlarını Yapılandır</AppButton>
      </div>
    </section>
  </Transition>
</template>

<style scoped>
.cookie {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: calc(var(--z-toast) - 1);
  display: grid;
  grid-template-columns: minmax(0, 1fr) 280px;
  align-items: center;
  gap: 24px 48px;
  padding: 24px var(--page-pad);
  background: var(--c-bg);
  box-shadow: 0 -4px 20px rgba(0, 0, 0, 0.16);
}

.cookie__title {
  margin: 0 0 8px;
  font-size: 18px;
  font-weight: 700;
}

.cookie__text,
.cookie__settings {
  font-size: 14px;
  line-height: 20px;
}

.cookie__text a {
  color: var(--c-text);
  font-weight: 600;
}

.cookie__settings {
  margin-top: 12px;
}

.cookie__actions {
  display: grid;
  gap: 8px;
}

@media (max-width: 767px) {
  .cookie {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    padding: 16px;
  }
}
</style>
