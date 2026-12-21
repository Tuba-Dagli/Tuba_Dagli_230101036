// Kullanıcı Sözleşmeleri (ilk ödevin data/agreements.js dosyasından scripts/import-first-project.mjs ile aktarılır).
import type { AgreementsData } from '~/types'
import raw from './agreements.json'

// JSON dosyasının biçimi aktarma betiğinde üretilir; tipi burada bildirilir
export const AGREEMENTS = raw as unknown as AgreementsData

/** Bilinmeyen sayfa adı ilk sözleşmeye (KVKK) düşer */
export function resolveAgreementSlug(slug: string | undefined): string {
  return slug && AGREEMENTS.pages[slug] ? slug : (AGREEMENTS.nav[0]?.slug ?? 'kvkk-aydinlatma-metni')
}

export const AGREEMENT_SLUGS = AGREEMENTS.nav.map((item) => item.slug)
