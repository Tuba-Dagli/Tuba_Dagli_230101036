<script setup lang="ts">
// Hesabım üst sayfası (CSR, iç içe rota): kullanıcı bilgisi, adresler, siparişler, iadeler, parola, üyelik iptali, favoriler, yorumlar.
// Alt sayfaların ortak başlık ve form ölçüleri (orijinal siteye göre) burada tanımlıdır.
definePageMeta({ layout: 'account', middleware: ['auth'] })
useSeoMeta({ title: 'Hesabım', robots: 'noindex' })
</script>

<template>
  <div class="account-page">
    <NuxtPage />
  </div>
</template>

<style scoped>
.account-page {
  padding-top: 44px;
}

.account-page :deep(.account-title) {
  margin-bottom: 28px;
  color: var(--c-ink);
  font-size: 22px;
  font-weight: 700;
  line-height: 28px;
}

.account-page :deep(.account-text) {
  font-size: 15px;
  line-height: 20px;
}

.account-page :deep(.field) {
  margin-bottom: 18px;
}

.account-page :deep(.field__label) {
  margin-bottom: 2px;
  color: var(--c-text);
  font-size: 15px;
  font-weight: 400;
}

.account-page :deep(.field__label span) {
  color: var(--c-sale);
}

.account-page :deep(.input),
.account-page :deep(.select select) {
  border-radius: 4px;
  font-size: 15px;
}

.account-page :deep(.input:disabled),
.account-page :deep(.birth select:disabled) {
  color: var(--c-muted-2);
  background: var(--c-disabled);
  opacity: 1;
}

.account-page :deep(.btn) {
  border-radius: 2px;
}

.account-page :deep(.account-alert) {
  margin-bottom: 16px;
  padding: 10px 12px;
  color: var(--c-sale);
  background: var(--c-error-bg);
  font-size: 14px;
}

@media (max-width: 1023px) {
  .account-page {
    padding-top: 24px;
  }
}
</style>
