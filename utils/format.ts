// Biçimlendirme yardımcıları (Nuxt utils/ klasörü otomatik içe aktarılır)
const priceFormatter = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** 5699 → "5.699,00 TL" */
export function formatPrice(value: number): string {
  return `${priceFormatter.format(value)} TL`
}

/** ISO tarih → "18 Aralık 2026" */
export function formatDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** İndirim yüzdesi: (5999, 4199) → 30 */
export function discountPercent(oldPrice: number | null, price: number): number {
  if (!oldPrice || oldPrice <= price) return 0
  return Math.round(((oldPrice - price) / oldPrice) * 100)
}

/** "Old Skool Çanta" → "old-skool-canta" */
export function slugify(text: string): string {
  const map: Record<string, string> = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', İ: 'i' }
  return text
    .toLocaleLowerCase('tr')
    .replace(/[çğıöşüİ]/g, (ch) => map[ch] ?? ch)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export const ORDER_STATUS_LABELS: Record<string, string> = {
  alindi: 'Sipariş alındı',
  hazirlaniyor: 'Hazırlanıyor',
  kargoda: 'Kargoya verildi',
  'teslim-edildi': 'Teslim edildi',
  iptal: 'İptal edildi'
}

/** "/media/x.svg" + "http://localhost:3000" → "http://localhost:3000/media/x.svg" (Open Graph ve JSON-LD için) */
export function toAbsoluteUrl(path: string, base: string): string {
  if (/^https?:\/\//.test(path)) return path
  return `${base.replace(/\/$/, '')}${path.startsWith('/') ? '' : '/'}${path}`
}
