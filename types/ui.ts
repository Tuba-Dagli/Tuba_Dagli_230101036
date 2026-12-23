export type DrawerName = 'cart' | 'menu' | 'search' | 'filters' | 'quickView'

export type ModalName = 'login' | 'address' | 'sizeGuide'

export type ToastType = 'success' | 'error' | 'info'

export interface Toast {
  id: number
  type: ToastType
  message: string
  action?: { label: string; to: string }
  /** Ekran okuyucuya okunan ek bilgi (ör. ürün adı); görünmez */
  detail?: string
}

export interface NavLink {
  label: string
  to: string
  highlight?: boolean
}

export interface NavGroup {
  label: string
  to?: string
  children: NavLink[]
}

export interface BreadcrumbItem {
  label: string
  to?: string
}

export interface SelectOption {
  label: string
  value: string
  disabled?: boolean
}

/** AppIcon atomunun desteklediği simgeler */
export type IconName =
  | 'menu' | 'search' | 'user' | 'heart' | 'heart-filled' | 'bag' | 'close' | 'chevron-left' | 'chevron-right'
  | 'chevron-down' | 'chevron-up' | 'plus' | 'minus' | 'filter' | 'check' | 'truck' | 'return' | 'store' | 'star'
  | 'trash' | 'edit' | 'pin' | 'info' | 'clipboard-plus' | 'sun' | 'moon' | 'arrow-right' | 'lock' | 'eye' | 'eye-off' | 'globe' | 'mail' | 'clock'
  | 'camera' | 'play' | 'chat' | 'link' | 'gift' | 'logout' | 'package' | 'cart' | 'phone' | 'facebook' | 'instagram' | 'x' | 'youtube'
