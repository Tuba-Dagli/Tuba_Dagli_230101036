// Arayüz durumu: çekmeceler (drawer), modallar, bildirimler (toast), çerez onayı
import type { Address, DrawerName, ModalName, Toast, ToastType } from '~/types'

export const useUiStore = defineStore('ui', () => {
  const activeDrawer = ref<DrawerName | null>(null)
  const activeModal = ref<ModalName | null>(null)
  const quickViewId = ref<string | null>(null)
  const editingAddress = ref<Address | null>(null)
  const toasts = ref<Toast[]>([])
  const cookieConsent = ref<'accepted' | 'rejected' | null>('accepted')
  /** Adres eklendiğinde/silindiğinde artar; adres listeleri bunu izleyerek yenilenir */
  const addressesVersion = ref(0)
  let nextToastId = 1

  const isOverlayOpen = computed(() => activeDrawer.value !== null || activeModal.value !== null)

  function openDrawer(name: DrawerName): void {
    activeModal.value = null
    activeDrawer.value = name
  }

  function closeDrawer(): void {
    activeDrawer.value = null
  }

  function openQuickView(productId: string): void {
    quickViewId.value = productId
    openDrawer('quickView')
  }

  function openModal(name: ModalName, address: Address | null = null): void {
    activeDrawer.value = null
    editingAddress.value = address
    activeModal.value = name
  }

  function closeModal(): void {
    activeModal.value = null
    editingAddress.value = null
  }

  function dismissToast(id: number): void {
    toasts.value = toasts.value.filter((toast) => toast.id !== id)
  }

  function pushToast(message: string, type: ToastType = 'success', action?: Toast['action'], detail?: string): void {
    const id = nextToastId++
    toasts.value = [...toasts.value.slice(-2), { id, type, message, action, detail }]
    if (import.meta.client) setTimeout(() => dismissToast(id), 4000)
  }

  function bumpAddresses(): void {
    addressesVersion.value += 1
  }

  function hydrateConsent(): void {
    cookieConsent.value = readStorage<'accepted' | 'rejected' | null>('vk-cookie-consent', null)
  }

  function setConsent(value: 'accepted' | 'rejected'): void {
    cookieConsent.value = value
    writeStorage('vk-cookie-consent', value)
  }

  if (import.meta.client) {
    watch(isOverlayOpen, (open) => document.body.classList.toggle('is-locked', open))
  }

  return {
    activeDrawer,
    activeModal,
    quickViewId,
    editingAddress,
    toasts,
    cookieConsent,
    addressesVersion,
    isOverlayOpen,
    openDrawer,
    closeDrawer,
    openQuickView,
    openModal,
    closeModal,
    pushToast,
    dismissToast,
    bumpAddresses,
    hydrateConsent,
    setConsent
  }
})
