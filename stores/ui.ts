// Arayüz durumu: çekmeceler (drawer), modallar, bildirimler (toast), çerez onayı
import type { Address, DrawerName, ModalName, Toast, ToastType } from '~/types'

/** nuxt.config.ts'teki ilk boyama betiği de bu anahtarı okur */
const THEME_KEY = 'vk-theme'

export const useUiStore = defineStore('ui', () => {
  const activeDrawer = ref<DrawerName | null>(null)
  const activeModal = ref<ModalName | null>(null)
  const quickViewId = ref<string | null>(null)
  /** Mini sepet ürün eklendiği için mi açıldı? (başlık buna göre değişir) */
  const cartJustAdded = ref(false)
  const editingAddress = ref<Address | null>(null)
  const toasts = ref<Toast[]>([])
  const cookieConsent = ref<'accepted' | 'rejected' | null>('accepted')
  /** Site açık temayla açılır (orijinaldeki gibi); seçim tarayıcıda hatırlanır */
  const theme = ref<'light' | 'dark'>('light')
  /** Adres eklendiğinde/silindiğinde artar; adres listeleri bunu izleyerek yenilenir */
  const addressesVersion = ref(0)
  let nextToastId = 1

  const isOverlayOpen = computed(() => activeDrawer.value !== null || activeModal.value !== null)

  function openDrawer(name: DrawerName): void {
    activeModal.value = null
    cartJustAdded.value = false
    activeDrawer.value = name
  }

  function openCartAdded(): void {
    openDrawer('cart')
    cartJustAdded.value = true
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

  function hydrateTheme(): void {
    theme.value = readStorage<'light' | 'dark'>(THEME_KEY, 'light') === 'dark' ? 'dark' : 'light'
  }

  function toggleTheme(): void {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    writeStorage(THEME_KEY, theme.value)
    // Açık temada nitelik kaldırılır; renkler assets/css/main.css içindeki değişkenlerden gelir
    if (theme.value === 'dark') document.documentElement.dataset.theme = 'dark'
    else delete document.documentElement.dataset.theme
  }

  if (import.meta.client) {
    watch(isOverlayOpen, (open) => document.body.classList.toggle('is-locked', open))
  }

  return {
    activeDrawer,
    activeModal,
    quickViewId,
    cartJustAdded,
    editingAddress,
    toasts,
    cookieConsent,
    theme,
    addressesVersion,
    isOverlayOpen,
    openDrawer,
    openCartAdded,
    closeDrawer,
    openQuickView,
    openModal,
    closeModal,
    pushToast,
    dismissToast,
    bumpAddresses,
    hydrateConsent,
    setConsent,
    hydrateTheme,
    toggleTheme
  }
})
