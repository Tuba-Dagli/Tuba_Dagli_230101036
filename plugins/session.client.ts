// Oturum eklentisi: kimlik durumunu dinler, sepet/favori/ödeme verisini tarayıcıdan yükler
// ve değişiklikleri hem tarayıcıya hem (giriş yapılmışsa) Firestore'a yazar.
import type { CartItem } from '~/types'

const CART_KEY = 'vk-cart'
const FAVORITES_KEY = 'vk-favorites'

export default defineNuxtPlugin((nuxtApp) => {
  // firebase.client.ts eklentisinin sağladığı servisler (tipli erişim için useServices)
  const services = useServices()
  const auth = useAuthStore()
  const cart = useCartStore()
  const favorites = useFavoritesStore()
  const checkout = useCheckoutStore()
  const ui = useUiStore()
  const catalog = useCatalogStore()

  auth.setMode(services.mode)

  // Tarayıcıda saklanan veriler (sepet, favoriler, oturum) sunucuda bilinmez. SSR ile gelen sayfalarda
  // hidrasyon uyuşmazlığı olmaması için bunlar hidrasyon bittikten sonra yüklenir;
  // CSR (ssr:false) sayfalarda hemen yüklenir ki middleware'ler beklemeden karar verebilsin.
  const hydrateLocal = (): void => {
    cart.merge(readStorage<CartItem[]>(CART_KEY, []))
    favorites.merge(readStorage<string[]>(FAVORITES_KEY, []))
    checkout.hydrate()
    ui.hydrateConsent()
    ui.hydrateTheme()
    catalog.hydrateRecent()
    cart.markHydrated()
  }

  let cartTimer: ReturnType<typeof setTimeout> | undefined
  watch(
    () => cart.items,
    (items) => {
      if (!cart.hydrated) return
      writeStorage(CART_KEY, items)
      const uid = auth.user?.uid
      if (!uid) return
      clearTimeout(cartTimer)
      cartTimer = setTimeout(() => {
        services.data.saveCart(uid, items).catch(() => ui.pushToast('Sepet hesabına kaydedilemedi.', 'error'))
      }, 600)
    },
    { deep: true }
  )

  watch(
    () => favorites.ids,
    (ids) => {
      if (!cart.hydrated) return
      writeStorage(FAVORITES_KEY, ids)
      const uid = auth.user?.uid
      if (uid) services.data.saveFavorites(uid, ids).catch(() => ui.pushToast('Favoriler kaydedilemedi.', 'error'))
    },
    { deep: true }
  )

  // Oturum değişikliklerini dinle: giriş yapılınca profil, hesap sepeti ve favoriler yüklenip birleştirilir
  const subscribeAuth = (): void => {
    services.auth.onChange(async (user) => {
      auth.setUser(user)
      if (user) {
        try {
          const [profile, remoteCart, remoteFavorites] = await Promise.all([
            services.data.getProfile(user.uid),
            services.data.getCart(user.uid),
            services.data.getFavorites(user.uid)
          ])
          auth.setProfile(profile)
          cart.merge(remoteCart)
          favorites.merge(remoteFavorites)
        } catch (error) {
          ui.pushToast(error instanceof Error ? error.message : 'Hesap bilgileri yüklenemedi.', 'error')
        }
      }
      auth.markReady()
    })
  }

  const start = (): void => {
    hydrateLocal()
    subscribeAuth()
  }
  // SSR sayfasında hidrasyon (async sayfalar dahil) bitene kadar beklenir: onNuxtReady
  if (nuxtApp.payload.serverRendered) onNuxtReady(start)
  else start()
})
