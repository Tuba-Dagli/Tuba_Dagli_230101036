// Ödeme adımları: üye girişi yapılmış olmalı ya da sepette "Misafir olarak ödeme" seçilmiş olmalı
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  await waitForAuthReady()
  if (useAuthStore().isLoggedIn || useCheckoutStore().state.guest) return
  return navigateTo({ path: '/giris', query: { redirect: to.fullPath } })
})
