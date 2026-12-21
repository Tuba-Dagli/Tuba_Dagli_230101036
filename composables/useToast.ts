// Bildirim (toast) kısayolları
import type { Toast } from '~/types'

export function useToast() {
  const ui = useUiStore()
  return {
    success: (message: string, action?: Toast['action'], detail?: string) => ui.pushToast(message, 'success', action, detail),
    error: (message: string) => ui.pushToast(message, 'error'),
    info: (message: string, detail?: string) => ui.pushToast(message, 'info', undefined, detail)
  }
}
