// Ödeme adımlarının sırası korunur: adres girilmeden kargo/kart adımına geçilemez
export default defineNuxtRouteMiddleware((to) => {
  if (import.meta.server) return
  const checkout = useCheckoutStore()
  if ((to.path === '/odeme/kargo' || to.path === '/odeme/kart') && !checkout.state.shippingAddress) {
    return navigateTo('/odeme/adres')
  }
})
