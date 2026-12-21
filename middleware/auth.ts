// Giriş zorunlu sayfalar: oturum yoksa giriş sayfasına yönlendirir, dönüş adresini saklar
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  await waitForAuthReady()
  if (!useAuthStore().isLoggedIn) {
    return navigateTo({ path: '/giris', query: { redirect: to.fullPath } })
  }
})
