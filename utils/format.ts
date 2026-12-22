// Biçimlendirme yardımcıları (Nuxt utils/ klasörü otomatik içe aktarılır)
/** Sekme başlıklarında ve paylaşım etiketlerinde kullanılan site adı (orijinal sitedeki gibi) */
export const SITE_NAME = 'Vans Türkiye'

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

// Türkçe harf içermeyen ama Türkçe olan, "I" harfi "ı" okunan kelimeler (ürün adlarında geçenler)
const TURKISH_PLAIN_I = new Set(['AYAKKABI', 'SIRT', 'HIRKA', 'ALTI', 'ASILAN', 'KADIN', 'ATKI', 'FERMUARLI', 'FARMUARLI', 'KILIFI', 'AKSESUARI', 'KISA'])

/**
 * "ÇOCUK SKATE KIDS AYAKKABI (4-8 YAŞ)" → "Çocuk Skate Kids Ayakkabı (4-8 Yaş)".
 * Türkçe kelimeler Türkçe kurala (I → ı), İngilizce seri adları İngilizce kurala (KIDS → Kids) göre yazılır;
 * "II" gibi Roma rakamları olduğu gibi kalır.
 */
export function titleCase(text: string): string {
  return text.replace(/\p{L}+/gu, (word) => {
    if (/^[IVX]{2,}$/.test(word)) return word
    const upper = word.toLocaleUpperCase('tr')
    const locale = /[ÇĞİÖŞÜçğıöşü]/.test(word) || TURKISH_PLAIN_I.has(upper) ? 'tr' : 'en'
    const lower = word.toLocaleLowerCase(locale)
    return lower.charAt(0).toLocaleUpperCase(locale) + lower.slice(1)
  })
}

/** "05321234567" → "532-123-45-67" (orijinal sitedeki 000-000-00-00 maskesi) */
export function formatPhone(input: string): string {
  const digits = input.replace(/\D/g, '').replace(/^0/, '').slice(0, 10)
  return [digits.slice(0, 3), digits.slice(3, 6), digits.slice(6, 8), digits.slice(8, 10)].filter(Boolean).join('-')
}

/** Adresin mahalle/ilçe/il satırı; boş kısımlar atlanır: "Moda, Kadıköy / İstanbul" ya da "İstanbul" */
export function addressRegion(address: { neighborhood: string; district: string; city: string }): string {
  const local = [address.neighborhood, address.district].filter(Boolean).join(', ')
  return local ? `${local} / ${address.city}` : address.city
}
