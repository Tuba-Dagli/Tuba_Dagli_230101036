// Bilgi tabanı içeriği (ilk ödevin data/helpCenter.js dosyasından scripts/import-first-project.mjs ile aktarılır).
// Sayfalar SSG olduğu için veri API yerine derleme sırasında okunur.
import type { HelpCenterData, HelpNavItem, RichLine } from '~/types'
import raw from './help-center.json'

// JSON dosyasının biçimi aktarma betiğinde üretilir; tipi burada bildirilir
export const HELP_CENTER = raw as unknown as HelpCenterData

/** Eski adlar: /bilgi/beden-tablosu → erkek beden tablosu */
const ALIASES: Record<string, string> = { 'beden-tablosu': 'erkek-beden-tablosu' }

export function parentOf(slug: string): HelpNavItem | null {
  return HELP_CENTER.nav.find((item) => item.children?.some((child) => child.slug === slug)) ?? null
}

export function labelOf(slug: string): string | null {
  for (const item of HELP_CENTER.nav) {
    if (item.slug === slug) return item.label
    const child = item.children?.find((entry) => entry.slug === slug)
    if (child) return child.label
  }
  return null
}

/** Bilinmeyen sayfa adı iletişim sayfasına düşer */
export function resolveHelpSlug(raw: string | undefined): string {
  const resolved = raw ? (ALIASES[raw] ?? raw) : HELP_CENTER.home
  return labelOf(resolved) ? resolved : HELP_CENTER.home
}

/** Bütün bilgi tabanı sayfa adları (prerender listesi için) */
export const HELP_SLUGS = HELP_CENTER.nav.flatMap((item) => [item.slug, ...(item.children ?? []).map((child) => child.slug)])

function plain(line: RichLine | { heading: string } | { list: string[] }): string {
  if (typeof line === 'string') return line
  if (Array.isArray(line)) return line.map((part) => plain(part)).join('')
  if ('list' in line) return line.list.join(' ')
  if ('heading' in line) return line.heading
  return line.text
}

export interface HelpSearchResult {
  slug: string
  page: string
  title: string
}

/** Bilgi bankasında arama: sorular, cevaplar, kampanyalar, İşlem Rehberi ve beden tabloları */
export function searchHelp(query: string): HelpSearchResult[] {
  const words = query.toLocaleLowerCase('tr').split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const matches = (text: string): boolean => {
    const lower = text.toLocaleLowerCase('tr')
    return words.every((word) => lower.includes(word))
  }
  const results: HelpSearchResult[] = []
  for (const [slug, items] of Object.entries(HELP_CENTER.faqPages)) {
    for (const item of items) {
      if (matches(`${item.q} ${item.a.map(plain).join(' ')}`)) results.push({ slug, page: labelOf(slug) ?? '', title: item.q })
    }
  }
  for (const group of HELP_CENTER.campaigns) {
    for (const item of group.items) {
      if (matches(`${item.title} ${item.lines.map(plain).join(' ')}`)) results.push({ slug: 'kampanya', page: 'Kampanya', title: item.title })
    }
  }
  for (const section of HELP_CENTER.guideSections) {
    if (matches(`${section.title} ${section.paras.map(plain).join(' ')}`)) {
      results.push({ slug: 'islem-rehberi', page: 'İşlem Rehberi', title: section.title })
    }
  }
  for (const [slug, chart] of Object.entries(HELP_CENTER.sizeCharts)) {
    if (matches(`${chart.title} beden tablosu ölçü`)) results.push({ slug, page: 'Beden Tablosu', title: chart.title })
  }
  return results
}
