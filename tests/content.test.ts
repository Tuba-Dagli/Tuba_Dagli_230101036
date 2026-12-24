// Aktarılan içerik sayfalarının bütünlük testleri:
// bağlantıların gerçek rotalara gitmesi, bölümlerdeki ürünlerin katalogda olması, bilgi tabanı araması.
import { describe, expect, it } from 'vitest'
import type { ContentSection } from '../types'
import { db } from '../server-api/lib/db'
import { HELP_CENTER, HELP_SLUGS, labelOf, resolveHelpSlug, searchHelp } from '../content/help-center'
import { AGREEMENTS, resolveAgreementSlug } from '../content/agreements'

const collections = new Set(db.collections.map((item) => item.slug))
const contentPages = new Set(db.contentPages.map((item) => item.slug))
const products = new Set(db.products.map((item) => item.id))
const STATIC = new Set(['/', '/hediye-rehberi', '/magazalar', '/hakkimizda', '/surdurulebilirlik', '/vegan', '/favoriler', '/giris', '/siparis-takibi', '/sepet'])

/** Bağlantı projede var olan bir sayfaya gidiyor mu? */
function routeExists(to: string): boolean {
  const [, section, slug] = to.split('/')
  if (STATIC.has(to)) return true
  if (section === 'koleksiyon') return collections.has(slug ?? '')
  if (section === 'spor') return contentPages.has(slug ?? '')
  if (section === 'urun') return products.has(slug ?? '')
  if (section === 'hediye-rehberi') return db.giftGuide.looks.some((look) => look.slug === slug)
  if (section === 'bilgi') return labelOf(slug ?? '') !== null
  if (section === 'sozlesmeler') return Boolean(AGREEMENTS.pages[slug ?? ''])
  return false
}

function linksOf(section: ContentSection): string[] {
  switch (section.type) {
    case 'hero':
      return section.to ? [section.to] : []
    case 'link-cards':
      return [...section.links.map((item) => item.to), ...section.cards.map((item) => item.to)]
    case 'video-banner':
      return [section.to]
    case 'media-trio':
      return section.items.flatMap((item) => (item.to ? [item.to] : []))
    case 'model-cards':
      return section.items.map((item) => item.to)
    default:
      return []
  }
}

describe('aksiyon sporu sayfaları', () => {
  it('dört spor sayfası bölümleriyle birlikte gelir', () => {
    for (const slug of ['kaykay', 'bmx', 'snow', 'sorf']) {
      const page = db.contentPages.find((item) => item.slug === slug)
      expect(page?.sections.length).toBeGreaterThan(3)
      expect(page?.sections[0]?.type).toBe('hero')
    }
  })

  it('içeriksiz sayfa yoktur ve her sporcu kartı Instagram hesabına gider', () => {
    for (const page of db.contentPages) {
      expect(page.sections.length, page.slug).toBeGreaterThan(0)
      for (const section of page.sections) {
        if (section.type !== 'athlete-carousel') continue
        for (const athlete of section.items) expect(athlete.instagram, athlete.label).toMatch(/^https:\/\/www\.instagram\.com\//)
      }
    }
  })

  it('bütün bağlantılar var olan sayfalara gider ve ürünler katalogdadır', () => {
    for (const page of db.contentPages) {
      for (const section of page.sections) {
        for (const to of linksOf(section)) expect(routeExists(to), `${page.slug}: ${to}`).toBe(true)
        if (section.type === 'product-shelf' || section.type === 'product-rail') {
          for (const id of section.productIds) expect(products.has(id), id).toBe(true)
        }
      }
    }
  })
})

describe('ana sayfa ve hediye rehberi', () => {
  it('ana sayfa slaytları orijinal sitedeki sırayla gelir', () => {
    const hero = db.banners.filter((banner) => banner.placement === 'home-hero')
    expect(hero.map((banner) => banner.title)).toEqual([
      'Yılbaşı Hediye Rehberi',
      "Seçili modellerde %40'a varan indirim",
      'SZA x VANS',
      'Pringle of Scotland x Vans',
      'Music T-Shirts'
    ])
    for (const banner of hero) expect(routeExists(banner.ctaLink), banner.ctaLink).toBe(true)
  })

  it('hediye kartları, ürün noktaları ve şeritler geçerlidir', () => {
    const cards = db.giftGuide.families.flatMap((family) => family.cards)
    expect(cards).toHaveLength(12)
    for (const card of cards) expect(routeExists(card.to), card.to).toBe(true)
    for (const look of db.giftGuide.looks) {
      expect(look.hotspots.length).toBeGreaterThan(0)
      for (const spot of look.hotspots) expect(products.has(spot.productId), spot.productId).toBe(true)
      expect(look.shelfIds.length).toBeGreaterThan(0)
    }
  })
})

describe('bilgi tabanı ve sözleşmeler', () => {
  it('bilinmeyen sayfa adları varsayılan sayfaya düşer', () => {
    expect(resolveHelpSlug('beden-tablosu')).toBe('erkek-beden-tablosu')
    expect(resolveHelpSlug('yok-boyle-sayfa')).toBe(HELP_CENTER.home)
    expect(resolveAgreementSlug('yok')).toBe('kvkk-aydinlatma-metni')
    expect(HELP_SLUGS).toContain('hediye-cekleri')
  })

  it('bilgi bankasında arama ilgili sayfaları bulur', () => {
    const results = searchHelp('fatura')
    expect(results.length).toBeGreaterThan(0)
    expect(results.every((result) => labelOf(result.slug) !== null)).toBe(true)
    expect(searchHelp('   ')).toEqual([])
  })
})
