<script setup lang="ts">
// Giriş (CSR): hedef sitedeki tek sütunlu "Giriş Yapın Veya Hesap Oluşturun" düzeni.
// Başarıdan sonra "redirect" sorgusundaki sayfaya döner.
definePageMeta({ layout: 'auth', middleware: ['guest'] })

const route = useRoute()
const redirect = computed(() => {
  const value = route.query.redirect
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : '/hesabim'
})

const registerTo = computed(() => (route.query.redirect ? `/kayit?redirect=${encodeURIComponent(redirect.value)}` : '/kayit'))

function done(): void {
  void navigateTo(redirect.value, { replace: true })
}

useSeoMeta({ title: 'Giriş Yap', description: 'Hesabına giriş yap; siparişlerini, adreslerini ve favorilerini yönet.' })
</script>

<template>
  <div class="auth-card">
    <AppHeading :level="1" variant="page" class="auth-card__title">Giriş Yapın Veya Hesap Oluşturun</AppHeading>
    <LoginForm @success="done" />
    <div class="auth-card__alt">
      <h2>Kayıt olarak devam et</h2>
      <AppButton block size="lg" :to="registerTo">Kayıt ol</AppButton>
    </div>
  </div>
</template>

<style scoped>
.auth-card {
  width: min(400px, 100%);
  padding: 20px 0 32px;
}

.auth-card__title {
  margin-bottom: 24px;
  font-size: 22px;
  font-weight: 600;
  text-align: center;
}

.auth-card__alt {
  display: grid;
  gap: 16px;
  margin-top: 32px;
  text-align: center;
}

.auth-card__alt h2 {
  font-size: 20px;
  font-weight: 600;
}

@media (max-width: 575px) {
  .auth-card {
    padding: 24px 16px;
  }
}
</style>
