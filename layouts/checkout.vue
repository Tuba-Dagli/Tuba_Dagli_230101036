<script setup lang="ts">
// Ödeme şablonu (template): orijinal sitedeki gibi yalnızca logodan oluşan sade başlık,
// adım göstergesi, içerik alanı ve sitenin normal footer'ı. Sepet ve ödeme sayfaları kullanır.
// Şablon veri içermez; adım bilgisi CheckoutSteps organizmasındadır.
</script>

<template>
  <div class="checkout-layout">
    <a href="#main" class="skip-link">İçeriğe geç</a>
    <header class="checkout-layout__head">
      <AppLogo />
    </header>
    <CheckoutSteps />
    <main id="main" class="checkout-layout__main" tabindex="-1">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
.checkout-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.checkout-layout__head {
  display: flex;
  align-items: center;
  height: 48px;
  padding: 0 var(--page-pad);
  background: var(--c-bg);
  border-bottom: 1px solid var(--c-line);
}

.checkout-layout__main {
  flex: 1;
  width: 100%;
  outline: none;
}

/* Ödeme adımlarının içerik kutusu (sepet sayfası kendi page-section boşluğunu kullanır) */
.checkout-layout__main :deep(.checkout),
.checkout-layout__main :deep(.confirm) {
  max-width: 1488px;
  margin: 0 auto;
  padding: 32px var(--page-pad) 64px;
}
</style>
