<script setup lang="ts">
// Organism: giriş modalı (yorum yazma, ödeme gibi akışların içinden açılır)
const ui = useUiStore()
const route = useRoute()
const open = computed(() => ui.activeModal === 'login')

watch(() => route.fullPath, () => {
  if (open.value) ui.closeModal()
})
</script>

<template>
  <BaseModal :open="open" title="Giriş Yap" width="440px" @close="ui.closeModal()">
    <LoginForm id-prefix="login-modal" @success="ui.closeModal()" />
    <p class="login-modal__register">
      Hesabın yok mu?
      <NuxtLink :to="{ path: '/kayit', query: { redirect: route.fullPath } }">Hemen üye ol</NuxtLink>
    </p>
  </BaseModal>
</template>

<style scoped>
.login-modal__register {
  margin-top: 20px;
  font-size: 14px;
  text-align: center;
}

.login-modal__register a {
  color: var(--c-text);
  font-weight: 600;
}
</style>
