<script setup lang="ts">
// Kimlik düzeni (giriş, kayıt, parola sıfırlama): sade başlık, ortalanmış form alanı
</script>

<template>
  <div class="auth-layout">
    <header class="auth-layout__head">
      <NuxtLink to="/" class="auth-layout__back"><AppIcon name="chevron-left" :size="18" /> Alışverişe dön</NuxtLink>
      <AppLogo />
      <span class="auth-layout__spacer" aria-hidden="true"></span>
    </header>
    <main id="main" class="auth-layout__main">
      <slot />
    </main>
    <footer class="auth-layout__foot">
      <NuxtLink to="/gizlilik-politikasi">Gizlilik Politikası</NuxtLink>
      <NuxtLink to="/uyelik-sozlesmesi">Üyelik Sözleşmesi</NuxtLink>
      <NuxtLink to="/kvkk-aydinlatma">KVKK Aydınlatma Metni</NuxtLink>
      <NuxtLink to="/sss">Yardım</NuxtLink>
    </footer>
  </div>
</template>

<style scoped>
.auth-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background: var(--c-bg);
}

.auth-layout__head {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  height: var(--header-h);
  padding: 0 var(--page-pad);
  background: var(--c-bg);
  border-bottom: 1px solid var(--c-line);
}

.auth-layout__back {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: var(--c-text);
  font-size: 14px;
  text-decoration: none;
}

.auth-layout__main {
  display: flex;
  flex: 1;
  justify-content: center;
  padding: 40px 16px 64px;
}

.auth-layout__foot {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px 20px;
  padding: 20px 16px;
  font-size: 12px;
}

.auth-layout__foot a {
  color: var(--c-muted-2);
}

@media (max-width: 575px) {
  .auth-layout__back span,
  .auth-layout__back {
    font-size: 0;
  }

  .auth-layout__main {
    padding-top: 24px;
  }
}
</style>
