// Tarayıcı depolaması için güvenli okuma/yazma (SSR'da ve gizli sekmede hata vermez)
export function readStorage<T>(key: string, fallback: T, area: 'local' | 'session' = 'local'): T {
  if (!import.meta.client) return fallback
  try {
    const store = area === 'local' ? window.localStorage : window.sessionStorage
    const raw = store.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function writeStorage<T>(key: string, value: T, area: 'local' | 'session' = 'local'): void {
  if (!import.meta.client) return
  try {
    const store = area === 'local' ? window.localStorage : window.sessionStorage
    store.setItem(key, JSON.stringify(value))
  } catch {
    /* depolama dolu ya da kapalı: sessizce geç */
  }
}

export function removeStorage(key: string, area: 'local' | 'session' = 'local'): void {
  if (!import.meta.client) return
  try {
    const store = area === 'local' ? window.localStorage : window.sessionStorage
    store.removeItem(key)
  } catch {
    /* yok say */
  }
}
