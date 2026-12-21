// Bildirim (toast) kısayolları
import type { Toast } from '~/types'

export function useToast() {
  const ui = useUiStore()
  return {
    success: (message: string, action?: Toast['action']) => ui.pushToast(message, 'success', action),
    error: (message: string) => ui.pushToast(message, 'error'),
    info: (message: string) => ui.pushToast(message, 'info')
  }
}
