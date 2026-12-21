// Firebase / demo servislerine erişim (yalnızca tarayıcıda kullanılabilir)
import type { AppServices } from '~/services/contracts'

export function useServices(): AppServices {
  const services = useNuxtApp().$services as AppServices | undefined
  if (!services) throw new Error('Kullanıcı servisleri yalnızca tarayıcıda kullanılabilir.')
  return services
}

/** Kimlik durumu ilk kez belirlenene kadar bekler (middleware'ler için) */
export function waitForAuthReady(): Promise<void> {
  const auth = useAuthStore()
  if (auth.ready) return Promise.resolve()
  return new Promise((resolve) => {
    const stop = watch(
      () => auth.ready,
      (ready) => {
        if (!ready) return
        stop()
        resolve()
      }
    )
  })
}

/** Tarayıcıdaki sepet yüklenene kadar bekler */
export function waitForCartReady(): Promise<void> {
  const cart = useCartStore()
  if (cart.hydrated) return Promise.resolve()
  return new Promise((resolve) => {
    const stop = watch(
      () => cart.hydrated,
      (hydrated) => {
        if (!hydrated) return
        stop()
        resolve()
      }
    )
  })
}
