// Ödeme adımları: sepet boşsa sepet sayfasına döner
export default defineNuxtRouteMiddleware(async () => {
  if (import.meta.server) return
  await waitForCartReady()
  if (useCartStore().isEmpty) {
    useUiStore().pushToast('Ödeme adımına geçmek için sepetine ürün eklemelisin.', 'info')
    return navigateTo('/sepet')
  }
})
