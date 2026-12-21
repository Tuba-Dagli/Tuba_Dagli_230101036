// Express katalog API'si için tipli istemci. Temel adres runtimeConfig.public.apiPath ('/api'):
// istekler aynı kökene gider, Nuxt bunları Express API'ye aktarır (nuxt.config.ts › routeRules proxy).
export type ApiQuery = Record<string, string | number | boolean | undefined>

export function useApi() {
  const config = useRuntimeConfig()
  return <T>(path: string, query?: ApiQuery): Promise<T> =>
    $fetch<T>(path, { baseURL: config.public.apiPath, query }) as Promise<T>
}

/** ofetch hatasından kullanıcıya gösterilecek mesajı ve durum kodunu çıkarır */
export function apiErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null) {
    const data = (error as { data?: { error?: { message?: string } } }).data
    if (data?.error?.message) return data.error.message
    const status = (error as { statusCode?: number }).statusCode
    if (status === undefined || status === 0) return 'Katalog sunucusuna ulaşılamadı. Express API çalışıyor mu? (npm run api)'
  }
  return 'Bir hata oluştu. Lütfen tekrar deneyin.'
}

export function apiErrorStatus(error: unknown): number | undefined {
  if (typeof error === 'object' && error !== null) return (error as { statusCode?: number }).statusCode
  return undefined
}

/** API 404 döndürdüyse Nuxt hata sayfasını (404) gösterir */
export function throwIfNotFound(error: unknown, what: string): void {
  if (apiErrorStatus(error) === 404) {
    throw createError({ statusCode: 404, statusMessage: `${what} bulunamadı`, fatal: true })
  }
}
