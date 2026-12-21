// Statik ve editoryal içerik tipleri
import type { Product } from './product'
export interface FaqItem {
  id: string
  category: string
  question: string
  answer: string
}

export interface StaticSection {
  heading: string
  paragraphs: string[]
  /** Marka sayfalarında bölüm fotoğrafı (Unsplash Lisansı) */
  image?: string
}

export interface StaticPageContent {
  slug: string
  title: string
  description: string
  sections: StaticSection[]
  /** Marka sayfalarının üstündeki tam genişlik fotoğraf */
  heroImage?: string
}

/** Görsel kutu: ana sayfa kategorileri, spor sayfası yeni ürünleri */
export interface TileItem {
  label: string
  to: string
  image: string
}

// ---- Bölüm bölüm kurulan içerik sayfaları (Aksiyon Sporları › Kaykay, BMX, Snow, Sörf) ----
// Veri ilk ödevden aktarılır (scripts/import-first-project.mjs → server-api/data/content-pages.json).

export interface LinkItem {
  label: string
  to: string
}

/** Görselli bağlantı kartı (kart şeridi, model kartları) */
export interface ImageLinkCard {
  title: string
  to: string
  image: string | null
  alt: string
}

interface SectionBase {
  id: string
}

export interface HeroSection extends SectionBase {
  type: 'hero'
  title: string
  text: string
  cta: string
  image: string | null
  video: string | null
  poster: string | null
  alt: string
  to: string | null
  layout: 'bottom-left' | 'right'
  theme: 'light' | 'dark'
  ctaStyle: 'link' | 'button'
  credit: string[]
  aspect: string | null
}

export interface LinkCardsSection extends SectionBase {
  type: 'link-cards'
  label: string
  hoverUnderline: boolean
  hoverTilt: boolean
  links: LinkItem[]
  cards: ImageLinkCard[]
}

export interface VideoClip {
  src: string | null
  poster: string | null
  label: string
}

export interface VideoBannerSection extends SectionBase {
  type: 'video-banner'
  title: string
  cta: string
  to: string
  videos: VideoClip[]
  underlineTitle: boolean
  showProgress: boolean
}

export interface Athlete {
  name: string
  label: string
  image: string | null
  /** Sporcunun Instagram hesabı (yeni sekmede açılır); yoksa sporcu sayfası açılır */
  instagram: string | null
  to: string
}

export interface AthleteCarouselSection extends SectionBase {
  type: 'athlete-carousel'
  title: string
  /** Ekranda yan yana tam görünen kart sayısı (verilmezse sabit genişlik) */
  columns: number | null
  variant: 'default' | 'bleed' | 'edge'
  items: Athlete[]
}

export interface ProductShelfSection extends SectionBase {
  type: 'product-shelf'
  title: string
  label: string
  shortPrice: boolean
  productIds: string[]
  /** API'nin productIds'ten çözdüğü ürünler */
  products?: Product[]
}

export interface ProductShowcaseSection extends SectionBase {
  type: 'product-rail'
  title: string
  label: string
  productIds: string[]
  /** Şeritte farklı yazılacak ad / görsel */
  overrides: Record<string, { name?: string; image?: string }>
  products?: Product[]
}

export interface MediaCard {
  kind: 'image' | 'video'
  title: string
  titleTheme: 'light' | 'dark'
  to: string | null
  image: string | null
  alt: string
  video: string | null
  poster: string | null
  label: string
  credit: string[]
  creditAlign: 'left' | 'center'
}

export interface MediaTrioSection extends SectionBase {
  type: 'media-trio'
  title: string
  items: MediaCard[]
}

export interface SectionHeadingSection extends SectionBase {
  type: 'section-heading'
  title: string
}

export interface ModelCardsSection extends SectionBase {
  type: 'model-cards'
  label: string
  items: ImageLinkCard[]
}

export interface NewsletterSection extends SectionBase {
  type: 'newsletter'
  title: string
  subtitle: string[]
  formTitle: string
  formText: string
  placeholder: string
  consentBefore: string
  consentLink: string
  consentAfter: string
  button: string
}

export type ContentSection =
  | HeroSection
  | LinkCardsSection
  | VideoBannerSection
  | AthleteCarouselSection
  | ProductShelfSection
  | ProductShowcaseSection
  | MediaTrioSection
  | SectionHeadingSection
  | ModelCardsSection
  | NewsletterSection

export interface ContentPage {
  slug: string
  title: string
  breadcrumb: Array<{ label: string; to: string | null }>
  sections: ContentSection[]
}

// ---- Yılbaşı Hediye Rehberi (ilk ödevden aktarılır → server-api/data/gift-guide.json) ----

/** Metin parçası: düz yazı ya da site içi bağlantı */
export interface TextPart {
  text: string
  to: string | null
}

export interface GiftQuestion {
  question: string
  answer: TextPart[]
}

export interface GiftCard {
  n: number
  title: string
  size: 'tall' | 'short'
  to: string
  image: string | null
  imageMobile: string | null
  video: string | null
  videoTablet: string | null
  videoMobile: string | null
}

export interface GiftFamily {
  id: string
  side: 'left' | 'right'
  title: string
  image: string
  imageMobile: string
  cards: GiftCard[]
}

export interface GiftHotspot {
  /** Fotoğraf genişliğine / yüksekliğine göre yüzde */
  x: number
  y: number
  productId: string
  product?: Product
}

export interface GiftLook {
  slug: string
  n: number
  title: string
  text: string
  image: string
  hotspots: GiftHotspot[]
  shelfTitle: string
  shelfIds: string[]
  shelf?: Product[]
}

export interface GiftGuide {
  hero: { video: string; videoTablet: string; videoMobile: string; fallback: string }
  intro: { left: { image: string; alt: string }; right: { image: string; alt: string }; paragraphs: string[] }
  meet: { image: string; imageMobile: string; alt: string }
  families: GiftFamily[]
  discover: GiftQuestion[]
  faq: GiftQuestion[]
  looks: GiftLook[]
}

// ---- Zengin metin (Bilgi tabanı, Kullanıcı Sözleşmeleri) ----

/** Bağlantı ya da kalın yazı parçası. to: site içi sayfa, target: aynı sayfadaki başlık */
export interface RichLink {
  text: string
  to: string | null
  target: string | null
  bold: boolean
}

export type RichPart = string | RichLink

/** Bir satır: tek parça ya da parçalar dizisi */
export type RichLine = RichPart | RichPart[]

// ---- Bilgi tabanı (ilk ödevin data/helpCenter.js dosyası → content/help-center.json) ----

export interface HelpNavItem {
  slug: string
  label: string
  children?: Array<{ slug: string; label: string }>
}

export interface SizeTable {
  title?: string
  /** cm: true olan sütunlar "in" seçilince inç'e çevrilir */
  columns: Array<{ label: string; cm?: boolean }>
  rows: string[][]
  note?: string
}

export interface SizeChart {
  title: string
  sections: Array<{ title: string; tables: SizeTable[]; faq?: Array<{ q: string; a: string }> }>
}

export interface HelpCampaignGroup {
  title: string
  items: Array<{ title: string; lines: RichLine[] }>
}

/** SSS cevabındaki satır: metin, ara başlık ya da madde listesi */
export type HelpAnswerLine = RichLine | { heading: string } | { list: string[] }

export interface HelpQuestion {
  q: string
  a: HelpAnswerLine[]
}

export interface HelpContactCard {
  icon: 'question' | 'mail' | 'phone'
  title: string
  text: string
  slug?: string
}

export interface HelpGuideSection {
  title: string
  paras: RichLine[]
}

export interface HelpCenterData {
  home: string
  nav: HelpNavItem[]
  sizeCharts: Record<string, SizeChart>
  campaigns: HelpCampaignGroup[]
  faqPages: Record<string, HelpQuestion[]>
  contactCards: HelpContactCard[]
  guideSections: HelpGuideSection[]
}

// ---- Kullanıcı Sözleşmeleri (ilk ödevin data/agreements.js dosyası → content/agreements.json) ----

export interface LegalTable {
  head: string[]
  /** Hücre: yazı ya da madde listesi */
  rows: Array<Array<string | string[]>>
  footer?: string[]
  narrow?: boolean
  centered?: boolean
}

/** Sözleşme metni bloğu: başlıklar, paragraf, satırlar, maddeler, etiketli satırlar, tablo … */
export interface LegalBlock {
  id?: string
  h2?: string
  h3?: RichLine
  h4?: string
  h4u?: string
  h5?: string
  hr?: boolean
  links?: RichLink[]
  p?: RichLine
  indent?: boolean
  numbered?: boolean
  lines?: RichLine[]
  deep?: boolean
  flat?: boolean
  bullets?: string[]
  kv?: Array<[string, string]>
  plain?: boolean
  table?: LegalTable
  pending?: string
}

export interface LegalPage {
  title: string | null
  plainTitle?: boolean
  compact?: boolean
  blocks: LegalBlock[]
}

export interface AgreementsData {
  nav: Array<{ slug: string; label: string }>
  pages: Record<string, LegalPage>
}

// ---- Hakkımızda (ilk ödevin data/hakkimizda.js dosyası → content/about.json) ----

/** Yıl bölümündeki blok: paragraf, büyük görsel, yan yana görseller ya da solda küçük görsel + metin */
export interface AboutBlock {
  text?: string
  image?: string
  images?: string[]
  wide?: boolean
  center?: boolean
}

export interface AboutData {
  title: string
  tagline: string
  timeline: Array<{ year: number; label?: string; blocks: AboutBlock[] }>
  /** Sağdaki siyah yıl şeridi: yıl ve dikey konumu (%) */
  railYears: Array<{ year: number; top: number }>
}
