<script setup lang="ts">
// Ödeme şablonu (template): dikkat dağıtmayan başlık + adım göstergesi + içerik alanı.
// Şablon veri içermez; adım bilgisi CheckoutSteps organizmasındadır.
</script>

<template>
  <div class="checkout-layout">
    <header class="checkout-layout__head">
      <NuxtLink to="/sepet" class="checkout-layout__back"><AppIcon name="chevron-left" :size="18" /> <span>Sepete dön</span></NuxtLink>
      <AppLogo />
      <p class="checkout-layout__secure"><AppIcon name="lock" :size="18" /> <span>Güvenli Ödeme</span></p>
    </header>
    <CheckoutSteps />
    <main id="main" class="checkout-layout__main container">
      <slot />
    </main>
    <footer class="checkout-layout__foot">
      <span>Sorun mu yaşıyorsun? <NuxtLink to="/iletisim">Bize ulaş</NuxtLink></span>
      <NuxtLink to="/mesafeli-satis-sozlesmesi">Mesafeli Satış Sözleşmesi</NuxtLink>
      <NuxtLink to="/iade-ve-degisim">İade ve Değişim</NuxtLink>
    </footer>
  </div>
</template>

<style scoped>
.checkout-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.checkout-layout__head {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  height: var(--header-h);
  padding: 0 var(--page-pad);
  border-bottom: 1px solid var(--c-line);
}

.checkout-layout__back,
.checkout-layout__secure {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--c-text);
  font-size: 14px;
  text-decoration: none;
}

.checkout-layout__secure {
  justify-self: end;
}

.checkout-layout__main {
  flex: 1;
  width: 100%;
  padding-top: 32px;
  padding-bottom: 64px;
}

.checkout-layout__foot {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px 24px;
  padding: 20px 16px;
  color: var(--c-muted-2);
  background: var(--c-surface);
  font-size: 12px;
}

.checkout-layout__foot a {
  color: var(--c-text);
}

@media (max-width: 575px) {
  .checkout-layout__back span,
  .checkout-layout__secure span {
    display: none;
  }
}
</style>
