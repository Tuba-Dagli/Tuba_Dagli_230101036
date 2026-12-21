// Express yardımcıları
import type { Request } from 'express'

/**
 * Görsel adreslerinin önüne eklenecek köken. Varsayılan boş: adresler göreli döner ("/media/…"),
 * tarayıcı bunları Nuxt üzerinden (proxy) alır. API doğrudan dışarıya açılacaksa MEDIA_ORIGIN verilir.
 */
export function originOf(_req: Request): string {
  return process.env.MEDIA_ORIGIN ?? ''
}

export type RawQuery = Record<string, unknown>

export const queryOf = (req: Request): RawQuery => req.query as RawQuery
