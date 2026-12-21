// Yalnızca misafirler: giriş yapmış kullanıcıyı hesabına (veya istenen sayfaya) yönlendirir
export default defineNuxtRouteMiddleware(async (to) => {
  if (import.meta.server) return
  await waitForAuthReady()
  if (useAuthStore().isLoggedIn) {
    const redirect = typeof to.query.redirect === 'string' && to.query.redirect.startsWith('/') ? to.query.redirect : '/hesabim'
    return navigateTo(redirect)
  }
})
