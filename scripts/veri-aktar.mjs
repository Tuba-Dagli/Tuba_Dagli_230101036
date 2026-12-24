// Orijinal siteye göre hazırlanan veri dosyalarını (üst klasördeki src/data, public/) Express API'sinin JSON dosyalarına aktarır.
//
// Kullanım (vans-nuxt klasöründe):  node scripts/veri-aktar.mjs [kaynak-src-klasoru]
// Varsayılan kaynak: ../src
//
// Üretilen dosyalar (server-api/data/):
//   products.json      ortak ürün dizinindeki (catalogIndex.js) tüm ürünler, API'nin ürün biçiminde
//   collections.json   menüden açılan bütün liste sayfaları (Kışa Hazır, Kadın › Kaykay, Outlet …): başlık,
//                      sayfa yolu ve ürün sırası
//   categories.json    Kadın / Erkek / Çocuk ve alt kategorileri
//   brands.json        ayakkabı serileri (Old Skool, Sk8-Hi …)
//   campaigns.json     öne çıkan koleksiyonlar
//   content-pages.json Aksiyon Sporları sayfaları (Kaykay, BMX, Snow, Sörf) bölüm bölüm
//   gift-guide.json    Yılbaşı Hediye Rehberi: aileler, kartlar, SSS ve 12 hediye önerisi sayfası
//   content/help-center.json, content/agreements.json, content/about.json  bilgi tabanı, sözleşmeler, Hakkımızda
//   shops.json         mağaza bulucudaki 16 mağaza
//   banners.json       ana sayfa slaytları (kaynaktaki HeroSection.vue sırasıyla)
//
// Ayrıca kaynağın public/images ve public/videos klasörleri bu projenin public/ klasörüne kopyalanır
// (Nuxt bunları /images/… ve /videos/… adresinden sunar).
//
// Görseller ve metinler kaynaktan olduğu gibi alınır (hoca hedef sitenin görsellerinin kullanılmasına izin verdi).
// Fiyatlar, stok adetleri, puanlar ve yorum sayıları örnek veridir. Betik her çalıştırıldığında aynı çıktıyı üretir.
import { cpSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const SRC = resolve(process.argv[2] ?? '../src')
const OUT = resolve('server-api/data')
const load = (file) => import(pathToFileURL(join(SRC, file)).href)

const { allProducts, describeProduct } = await load('data/catalogIndex.js')
const { COLLECTIONS, getCollectionPage } = await load('data/collections.js')
const { DERIVED_VIEWS, getDerivedPage } = await load('data/newArrivals.js')
const { CONTENT_PAGES } = await load('data/pages.js')
const PUBLIC = resolve(SRC, '..', 'public')

// ---- yardımcılar ----
const TR = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i', û: 'u' }
export const slugify = (text) =>
  String(text)
    .toLocaleLowerCase('tr-TR')
    .replace(/[çğıöşüâîû]/g, (ch) => TR[ch])
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

// Kimliğe bağlı sabit sözde rastgele sayı (çıktı her çalıştırmada aynı)
function hash(text) {
  let h = 2166136261
  for (const ch of text) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
  return (h >>> 0) / 4294967295
}

const COLOR_HEX = [
  [/leopar/i, '#b07a3c'],
  [/dama|check/i, '#3c3c3c'],
  [/siyah|black/i, '#1b1b1b'],
  [/beyaz|white|krem|cream|ekru|off/i, '#f2efe8'],
  [/lacivert|navy/i, '#1f2a44'],
  [/açık mavi|light blue/i, '#a9c7e8'],
  [/mavi|blue|turkuaz/i, '#2f5d9b'],
  [/kırmızı|red/i, '#b3261e'],
  [/bordo|burgundy/i, '#6d1f2b'],
  [/pembe|pink/i, '#e8a3b8'],
  [/mor|lila|purple/i, '#7b5aa6'],
  [/yeşil|green|haki|khaki|olive/i, '#5b6b3a'],
  [/sarı|yellow|hardal/i, '#d9a62e'],
  [/turuncu|orange/i, '#e07a2e'],
  [/kahverengi|brown|bej|beige|taba|gum/i, '#8a6a4a'],
  [/antrasit|gri|grey|gray/i, '#7d7d7d']
]
const colorHex = (name) => COLOR_HEX.find(([re]) => re.test(name ?? ''))?.[1] ?? '#9a9a9a'

const CATEGORY_SLUG = { Ayakkabı: 'ayakkabi', Giyim: 'giyim', Aksesuar: 'aksesuar' }

function shapeOf(product) {
  const text = `${product.name} ${product.subCategory ?? ''}`.toLowerCase()
  if (product.category === 'Ayakkabı') {
    if (/sk8-hi|bilekli|hi\b|bot/.test(text)) return 'high'
    if (/slip-on|slip on/.test(text)) return 'slip'
    if (/sandalet|terlik/.test(text)) return 'sandal'
    return 'low'
  }
  if (product.category === 'Giyim') {
    if (/kapüşon|hoodie|sweat/.test(text)) return 'hoodie'
    if (/pantolon|jean|eşofman/.test(text)) return 'pants'
    if (/şort|boardshort/.test(text)) return 'shorts'
    if (/ceket|mont|yelek|parka/.test(text)) return 'jacket'
    return 'tee'
  }
  if (/sırt/.test(text)) return 'backpack'
  if (/çanta/.test(text)) return 'bag'
  if (/bere/.test(text)) return 'beanie'
  if (/şapka/.test(text)) return 'cap'
  if (/çorap/.test(text)) return 'socks'
  if (/kemer/.test(text)) return 'belt'
  return 'bag'
}

// ---- liste sayfaları (koleksiyonlar) ----
const pages = [
  ...Object.keys(COLLECTIONS).map((view) => getCollectionPage(view)),
  ...DERIVED_VIEWS.map((view) => getDerivedPage(view))
]
const pageIds = new Map()
for (const page of pages) {
  const ids = []
  for (const section of page.sections) for (const item of section.items ?? []) if (!ids.includes(item.id)) ids.push(item.id)
  pageIds.set(page.id, ids)
}
// Sabit sayfalar: orijinal sitedeki görünüm adı → Nuxt rotası
const STATIC_VIEWS = {
  'hediye-rehberi': '/hediye-rehberi',
  magazalar: '/magazalar',
  hakkimizda: '/hakkimizda',
  surdurulebilirlik: '/surdurulebilirlik',
  vegan: '/vegan',
  favoriler: '/favoriler',
  giris: '/giris',
  'parola-sifirlama': '/sifremi-unuttum',
  'siparis-takibi': '/siparis-takibi',
  'ulke-secimi': '/ulke-secimi',
  sepet: '/sepet'
}
export function routeForView(view, param = null) {
  if (!view) return null
  if (view === 'home') return '/'
  // Bilgi tabanı (#/bilgi/<sayfa>) ve sözleşmeler (#/sozlesmeler/<sayfa>)
  if (view === 'bilgi') return `/bilgi/${param ?? 'iletisim'}`
  if (view === 'sozlesmeler') return param ? `/sozlesmeler/${param}` : '/sozlesmeler'
  if (STATIC_VIEWS[view]) return STATIC_VIEWS[view]
  // Orijinalde "Skate Klasikleri" ayrı bir sayfa değildir, kaykay ürünlerinin listesini açar
  if (view === 'kaykay-skate-klasikleri') return '/koleksiyon/skate-koleksiyonu'
  if (pageIds.has(view)) return `/koleksiyon/${view}`
  // Bölüm bölüm kurulan içerik sayfaları (Kaykay, BMX, Snow, Sörf ve bunların alt sayfaları)
  if (CONTENT_PAGES[view]) return `/spor/${view}`
  return null
}

const inList = (view) => new Set(pageIds.get(view) ?? [])
const women = inList('kadin')
const men = inList('erkek')
const kids = inList('cocuk')
const bestSellers = inList('cok-satanlar')
const outlet = inList('outlet')

// ---- seriler: ürün adındaki modele göre ----
const BRAND_RULES = [
  [/old\s*s(k|ch)ool/i, 'old-skool'],
  [/sk8[\s-]*hi/i, 'sk8-hi'],
  [/authentic/i, 'authentic'],
  [/slip[\s-]*on/i, 'slip-on'],
  [/knu[\s-]*skool/i, 'knu-skool'],
  [/half\s*cab/i, 'half-cab'],
  [/(^|[^a-zçğıöşü])era([^a-zçğıöşü]|$)/i, 'era'],
  [/crosspath|ultrarange|mte|gore-tex/i, 'mte'],
  [/rowan/i, 'rowan']
]
function brandOf(p) {
  const text = `${p.model ?? ''} ${p.name}`
  for (const [re, slug] of BRAND_RULES) if (re.test(text)) return slug
  return 'vans'
}

// ---- ürünler ----
const BADGES = new Set(['Yeni', 'Düşük Stok', 'Tükendi'])
const products = allProducts.map((p, index) => {
  const r = hash(p.id)
  const gender = kids.has(p.id) || p.gender === 'Çocuk' ? 'cocuk' : women.has(p.id) && men.has(p.id) ? 'unisex' : women.has(p.id) || p.gender === 'Kadın' ? 'kadin' : men.has(p.id) || p.gender === 'Erkek' ? 'erkek' : 'unisex'
  const cat = CATEGORY_SLUG[p.category] ?? 'aksesuar'
  const tops = gender === 'unisex' ? ['kadin', 'erkek'] : [gender]
  const categorySlugs = tops.flatMap((top) => [top, `${top}-${cat}`])
  const oldPrice = p.originalPrice ?? p.previousPrice ?? null
  const soldOut = p.badge === 'Tükendi' || p.soldOut === true
  const sizes = (p.sizes?.length ? p.sizes : [{ label: 'Standart', available: true }]).map((size, i) => ({
    label: String(size.label),
    stock: soldOut || size.available === false ? 0 : 2 + Math.floor(hash(`${p.id}-${i}`) * 12)
  }))
  const type = slugify(p.subCategory ?? p.category ?? 'urun')
  const color = p.color ?? 'Tek Renk'
  const images = (p.images?.length ? p.images : [p.image]).filter(Boolean)
  return {
    id: p.id,
    slug: p.id,
    name: p.name,
    brandSlug: brandOf(p),
    categorySlugs,
    type,
    typeLabel: p.subCategory ?? p.category ?? 'Ürün',
    gender,
    ageGroup: p.ageGroup === '0-1' ? 'bebek' : p.ageGroup === '1-4' || p.ageGroup === '4-8' ? 'cocuk' : p.ageGroup === '8-14' ? 'genc' : null,
    price: p.price,
    oldPrice: oldPrice && oldPrice > p.price ? oldPrice : null,
    discountRate: oldPrice && oldPrice > p.price ? Math.round((1 - p.price / oldPrice) * 100) : 0,
    color: { name: color, hex: colorHex(color) },
    colorGroup: p.colorGroup ?? p.name,
    variantCount: p.colorCount ?? 1,
    sizes,
    images,
    shape: shapeOf(p),
    palette: { primary: colorHex(color), secondary: '#f2efe8', sole: '#f2efe8', pattern: /dama|check/i.test(color) ? 'checker' : 'plain' },
    badge: BADGES.has(p.badge) ? p.badge : null,
    description: describeProduct(p),
    features: p.features ?? [],
    material: '',
    rating: Math.round((3.9 + r * 1.0) * 10) / 10,
    reviewCount: Math.floor(hash(`${p.id}-r`) * 160),
    isNew: p.isNew === true || (p.isNew !== false && p.badge === 'Yeni'),
    isBestSeller: bestSellers.has(p.id),
    tags: [
      ...(p.collectionTitle ? [slugify(p.collectionTitle)] : []),
      ...(p.subCategory ? [slugify(p.subCategory)] : []),
      ...(outlet.has(p.id) || p.isOutlet ? ['outlet'] : [])
    ],
    createdAt: new Date(Date.UTC(2026, 10, 30) - index * 3600 * 1000 * 7).toISOString()
  }
})

// ---- seriler (markalar) ----
const BRAND_INFO = {
  'old-skool': ['Old Skool', 'Yan şeridiyle tanınan klasik'],
  'sk8-hi': ['Sk8-Hi', 'Bilekli klasik'],
  authentic: ['Authentic', 'İlk Vans modeli'],
  'slip-on': ['Slip-On', 'Bağcıksız klasik'],
  era: ['Era', 'Dolgulu yakalı kaykay klasiği'],
  'knu-skool': ['Knu Skool', 'Kalın dilli, dolgun silüet'],
  'half-cab': ['Half Cab', 'Yarım bilekli kaykay modeli'],
  mte: ['MTE', 'Her mevsim, her zemin'],
  rowan: ['Rowan', 'Kaykay için tasarlandı'],
  vans: ['Vans', 'Giyim, aksesuar ve diğer modeller']
}
const brands = Object.entries(BRAND_INFO)
  .map(([slug, [name, tagline]]) => {
    const first = products.find((product) => product.brandSlug === slug)
    return {
      slug,
      name,
      tagline,
      description: `${name} serisindeki ayakkabı, giyim ve aksesuarlar.`,
      heroImage: first?.images[0] ?? '',
      accent: '#1b1b1b'
    }
  })
  .filter((brand) => products.some((product) => product.brandSlug === brand.slug))

// ---- kategoriler ----
const TOP = [
  ['kadin', 'Kadın', '/images/kategori-kadin-yilbasi.avif'],
  ['erkek', 'Erkek', '/images/kategori-erkek-yilbasi.avif'],
  ['cocuk', 'Çocuk', '/images/kategori-cocuk-yilbasi.avif']
]
const SUBS = [
  ['ayakkabi', 'Ayakkabı'],
  ['giyim', 'Giyim'],
  ['aksesuar', 'Aksesuar']
]
let order = 0
const categories = TOP.flatMap(([slug, name, image]) => [
  { slug, name, parentSlug: null, gender: slug, description: `${name} ayakkabı, giyim ve aksesuarları.`, image, order: ++order },
  ...SUBS.map(([sub, subName]) => ({
    slug: `${slug}-${sub}`,
    name: `${name} ${subName}`,
    parentSlug: slug,
    gender: slug,
    description: `${name} ${subName.toLocaleLowerCase('tr-TR')} ürünleri.`,
    image: products.find((product) => product.categorySlugs.includes(`${slug}-${sub}`))?.images[0] ?? image,
    order: ++order
  }))
])

// ---- koleksiyonlar ----
const known = new Set(products.map((product) => product.id))
// Orijinal sitedeki sayfa yollarında "Anasayfa"dan sonra gelen ara başlıklar
const ALL_PRODUCTS = { label: 'Tüm Ürünler', to: '/koleksiyon/tum-urunler' }
const FEATURED = { label: 'Öne Çıkanlar', to: null }
const PARENT_CRUMB = {
  'Yeni Gelenler': FEATURED,
  'Çok Satanlar': FEATURED,
  'Vans Premium': FEATURED,
  Ayakkabılar: ALL_PRODUCTS,
  Giyim: ALL_PRODUCTS,
  Aksesuarlar: ALL_PRODUCTS
}
function breadcrumbOf(page) {
  const [home, first, ...rest] = (page.breadcrumb ?? [{ label: 'Anasayfa', view: 'home' }, { label: page.title }]).map((crumb) => ({
    label: crumb.label,
    to: routeForView(crumb.view)
  }))
  const parent = PARENT_CRUMB[first.label]
  // Ayakkabı modelleri (Old Skool, Authentic …) orijinalde "Classics" altındadır
  const model = first.label === 'Ayakkabılar' && rest.length ? [{ label: 'Classics', to: '/koleksiyon/core-classics' }] : []
  return [home, ...(parent ? [parent] : []), first, ...model, ...rest]
}
// Orijinal sitedeki sekme başlıkları (sayfa başlığından farklı olanlar)
const SEO_TITLES = {
  'cok-satanlar': 'Çok Satan Ayakkabı, Giyim ve Aksesuar',
  'yeni-gelenler': 'Yeni Gelen Ayakkabı, Giyim ve Aksesuar',
  'yeni-gelen-ayakkabilar': 'Yeni Gelen Ayakkabı Modelleri',
  outlet: 'Outlet: İndirimli Ayakkabı, Giyim ve Aksesuar',
  'vans-premium': 'Premium Ayakkabı, Giyim ve Aksesuar',
  giyim: 'Giyim Modelleri ve Koleksiyonları',
  'old-skool': 'Old Skool Ayakkabı Modelleri',
  kadin: 'Kadın Ayakkabı, Giyim ve Aksesuar',
  kaykay: 'Skate Dünyası, Sporcular ve Rowan Z3',
  bmx: 'BMX Dünyası ve Proof WaffleCup',
  snow: 'Snowboard Koleksiyonu',
  sorf: 'Sörf Dünyası ve UltraRange 2.0'
}
const collections = pages.map((page) => ({
  slug: page.id,
  title: page.title,
  seoTitle: SEO_TITLES[page.id] ?? page.title,
  breadcrumb: breadcrumbOf(page),
  productIds: (pageIds.get(page.id) ?? []).filter((id) => known.has(id)),
  totalCount: page.totalCount ?? null
}))

// ---- kampanyalar (öne çıkan koleksiyonlar) ----
const CAMPAIGNS = [
  ['outlet', 'Outlet', "Seçili modellerde %40'a varan indirim", 'İndirim'],
  ['yeni-gelenler', 'Yeni Gelenler', 'Sezonun yeni ürünleri', 'Yeni'],
  ['cok-satanlar', 'Çok Satanlar', 'En çok tercih edilenler', 'Popüler'],
  ['kisa-hazir', 'Kışa Hazır', 'MTE koleksiyonu', 'Sezon'],
  ['vans-premium', 'Vans Premium', 'Premium seri', 'Premium'],
  ['ozel-koleksiyonlar', 'Özel Koleksiyonlar', 'İş birlikleri', 'Koleksiyon']
]
const campaigns = CAMPAIGNS.map(([slug, title, subtitle, badge]) => {
  const ids = pageIds.get(slug) ?? []
  const first = products.find((product) => product.id === ids[0])
  return {
    slug,
    title,
    subtitle,
    badge,
    description: `${title}: ${subtitle.toLocaleLowerCase('tr-TR')}.`,
    banner: first?.images[0] ?? '',
    filter: { collection: slug },
    startsAt: '2026-11-01',
    endsAt: '2027-01-31'
  }
})

// ---- video ve kapak adresleri ----
// Kaynakta her video .webm ve .mp4 olarak, kapağı da aynı adlı .jpg olarak durur.
// Nuxt tarafındaki AppVideo tek kaynak aldığı için her tarayıcıda açılan .mp4 seçilir.
const publicFile = (path) => existsSync(join(PUBLIC, path))
function videoUrl(path) {
  if (!path) return null
  const mp4 = path.replace(/\.(webm|mp4)$/i, '.mp4')
  return publicFile(mp4) ? mp4 : path
}
function posterUrl(path, poster) {
  if (poster) return poster
  if (!path) return null
  const jpg = path.replace(/\.(webm|mp4)$/i, '.jpg')
  return publicFile(jpg) ? jpg : null
}

// ---- içerik sayfaları (Aksiyon Sporları › Kaykay, BMX, Snow, Sörf ve alt sayfaları) ----
// data/pages.js verisi bölüm bölüm aktarılır; "view" ve "productId" alanları Nuxt rotasına çevrilir.
const targetOf = (item) => (item.productId ? `/urun/${item.productId}` : routeForView(item.view))
const link = (item) => ({ label: item.label, to: routeForView(item.view) ?? '/' })
const card = (item) => ({ title: item.title ?? '', to: targetOf(item) ?? '/', image: item.image ?? null, alt: item.alt ?? item.label ?? '' })

function convertSection(section) {
  const base = { id: section.id, type: section.type }
  switch (section.type) {
    case 'hero':
      return {
        ...base,
        title: section.title,
        text: section.text ?? '',
        cta: section.cta ?? '',
        image: section.image ?? null,
        video: videoUrl(section.video),
        poster: posterUrl(section.video, section.poster),
        alt: section.alt ?? '',
        to: targetOf(section),
        layout: section.layout === 'right' ? 'right' : 'bottom-left',
        theme: section.theme === 'dark' ? 'dark' : 'light',
        ctaStyle: section.ctaStyle === 'button' ? 'button' : 'link',
        credit: section.credit ?? [],
        aspect: section.aspect ?? null
      }
    case 'link-cards':
      return {
        ...base,
        label: section.label ?? 'Bağlantılar',
        hoverUnderline: section.hoverUnderline === true,
        hoverTilt: section.hoverTilt === true,
        links: (section.links ?? []).map(link),
        cards: (section.cards ?? []).map(card)
      }
    case 'video-banner': {
      const list = section.videos?.length ? section.videos : section.video ? [{ src: section.video, poster: section.poster, label: section.label }] : []
      return {
        ...base,
        title: section.title,
        cta: section.cta ?? '',
        to: routeForView(section.view) ?? '/',
        videos: list.map((item) => ({ src: videoUrl(item.src), poster: posterUrl(item.src, item.poster), label: item.label ?? '' })),
        underlineTitle: section.underlineTitle !== false,
        showProgress: section.showProgress === true
      }
    }
    case 'athlete-carousel':
      return {
        ...base,
        title: section.title,
        columns: section.columns ?? null,
        variant: section.variant === 'bleed' || section.variant === 'edge' ? section.variant : 'default',
        items: section.items.map((athlete) => ({
          name: athlete.name ?? '',
          label: athlete.label,
          image: athlete.image ?? null,
          instagram: athlete.instagram
        }))
      }
    case 'product-shelf':
      return { ...base, title: section.title ?? '', label: section.label ?? 'Ürünler', shortPrice: section.shortPrice !== false, productIds: section.productIds }
    case 'product-rail':
      return { ...base, title: section.title ?? '', label: section.label ?? 'Ürünler', productIds: section.productIds, overrides: section.overrides ?? {} }
    case 'media-trio':
      return {
        ...base,
        title: section.title ?? '',
        items: section.items.map((item) => ({
          kind: item.type === 'video' ? 'video' : 'image',
          title: item.title ?? '',
          titleTheme: item.titleTheme === 'dark' ? 'dark' : 'light',
          to: targetOf(item),
          image: item.image ?? null,
          alt: item.alt ?? '',
          video: videoUrl(item.video),
          poster: posterUrl(item.video, item.poster),
          label: item.label ?? '',
          credit: item.credit ?? [],
          creditAlign: item.creditAlign === 'center' ? 'center' : 'left'
        }))
      }
    case 'section-heading':
      return { ...base, title: section.title }
    case 'model-cards':
      return { ...base, label: section.label ?? 'Modeller', items: section.items.map(card) }
    case 'newsletter':
      return {
        ...base,
        title: section.title,
        subtitle: section.subtitle ?? [],
        formTitle: section.formTitle ?? '',
        formText: section.formText ?? '',
        placeholder: section.placeholder ?? 'E-posta Adresi *',
        consentBefore: section.consentBefore ?? '',
        consentLink: section.consentLink ?? 'KVKK Aydınlatma Metni',
        consentAfter: section.consentAfter ?? '',
        button: section.button ?? 'Kayıt Ol'
      }
    default:
      throw new Error(`Bilinmeyen bölüm türü: ${section.type}`)
  }
}

// Bölümü olmayan kayıtlar (sporcular, Skate Klasikleri) orijinalde sayfa değildir, aktarılmaz
const contentPages = Object.entries(CONTENT_PAGES).filter(([, page]) => page.sections.length).map(([slug, page]) => ({
  slug,
  title: page.title,
  seoTitle: SEO_TITLES[slug] ?? page.title,
  breadcrumb: (page.breadcrumb ?? [{ label: 'Anasayfa', view: 'home' }, { label: page.title }]).map((crumb) => ({
    label: crumb.label,
    to: routeForView(crumb.view)
  })),
  sections: page.sections
    .filter((section) => section.type !== 'media-trio' || section.items.length)
    .map(convertSection)
}))
// Bölümlerdeki ürün kimlikleri katalogda olmalı
for (const page of contentPages)
  for (const section of page.sections)
    for (const id of section.productIds ?? []) if (!known.has(id)) throw new Error(`${page.slug}: ürün bulunamadı (${id})`)

// ---- ana sayfa slaytları (kaynaktaki HeroSection.vue dosyasındaki sırayla) ----
// Videolu slaytların görseli, videonun ilk karesidir (video inene kadar kapak olarak görünür)
const HERO_SLIDES = [
  ['hero-hediye-rehberi', 'Yılbaşı Hediye Rehberi', '/images/hero-yilbasi-hediye-rehberi.webp', '/videos/hero/yilbasi-hediye-rehberi.mp4', 'hediye-rehberi'],
  ['hero-sezon-indirimi', "Seçili modellerde %40'a varan indirim", '/images/sezon-desk-0112.avif', null, 'outlet'],
  ['hero-sza', 'SZA x VANS', '/images/sza-desktop.avif', null, 'vansza'],
  ['hero-pringle', 'Pringle of Scotland x Vans', '/images/HP-Hero-Banner_Desktop_1.avif', null, 'skate-koleksiyonu'],
  ['hero-music', 'Music T-Shirts', '/images/hero-vans-muzik-koleksiyonu.webp', '/videos/hero/vans-muzik-koleksiyonu.mp4', 'music-t-shirts']
]
const heroBanners = HERO_SLIDES.map(([id, title, image, video, view]) => ({
  id,
  placement: 'home-hero',
  title,
  subtitle: '',
  ctaLabel: 'Alışverişe Başla',
  ctaLink: routeForView(view) ?? '/',
  image: image ?? '',
  theme: 'dark',
  ...(video ? { video } : {})
}))
// ---- Yılbaşı Hediye Rehberi (data/giftGuide.js ve data/giftShelf.js veri dosyaları) ----
// Görsel ve videolar orijinal sitedeki gibi: /images/... yerel dosyalar, diğerleri Vans CDN adresi (giftMedia).
const gift = await load('data/giftGuide.js')
const { GIFT_SHELF_LISTS } = await load('data/giftShelf.js')
const lookSlug = (n) => gift.lookSlugOf(n)
const giftCardTo = (card) => (lookSlug(card.n) ? `/hediye-rehberi/${lookSlug(card.n)}` : routeForView(card.view) ?? '/')
const textParts = (parts) =>
  parts.map((part) => (typeof part === 'string' ? { text: part, to: null } : { text: part.text, to: routeForView(part.view, part.param) ?? '/' }))
// Kaynaktaki şerit eşleşmesi (A: kadın, B/F: çocuk + bebek, C/D: çocuk, E: erkek)
const SHELF_BY_LOOK = {
  'asi-kuzen': 'A', 'enerji-bombasi': 'B', 'minik-diktator': 'C', 'gonullerin-prensesi': 'D',
  'sakamatik-baba': 'E', 'havali-anne': 'A', 'haylaz-maymun': 'F', 'kaykayci-cocuk': 'C',
  'fazla-havali-kiz-kardes': 'A', 'toksik-erkek-arkadas': 'E', 'hayalindeki-kiz-arkadas': 'A',
  'nereden-ciktigi-belirsiz-misafir': 'A'
}
const giftGuide = {
  hero: {
    video: gift.giftMedia(gift.GIFT_HERO.video),
    videoTablet: gift.giftMedia(gift.GIFT_HERO.videoTablet),
    videoMobile: gift.giftMedia(gift.GIFT_HERO.videoMobile),
    fallback: gift.GIFT_HERO.fallback
  },
  intro: {
    left: { image: gift.giftMedia(gift.GIFT_INTRO.left.image), alt: gift.GIFT_INTRO.left.alt },
    right: { image: gift.giftMedia(gift.GIFT_INTRO.right.image), alt: gift.GIFT_INTRO.right.alt },
    paragraphs: gift.GIFT_INTRO.paragraphs
  },
  meet: { image: gift.giftMedia(gift.GIFT_MEET_IMAGE.image), imageMobile: gift.giftMedia(gift.GIFT_MEET_IMAGE.imageMobile), alt: gift.GIFT_MEET_IMAGE.alt },
  families: gift.GIFT_FAMILIES.map((family) => ({
    id: family.id,
    side: family.side === 'right' ? 'right' : 'left',
    title: family.title,
    image: gift.giftMedia(family.image),
    imageMobile: gift.giftMedia(family.imageMobile ?? family.image),
    cards: family.cards.map((item) => ({
      n: item.n,
      title: item.title,
      size: item.size === 'tall' ? 'tall' : 'short',
      to: giftCardTo(item),
      image: gift.giftMedia(item.image ?? null),
      imageMobile: gift.giftMedia(item.imageMobile ?? item.image ?? null),
      video: gift.giftMedia(item.video ?? null),
      videoTablet: gift.giftMedia(item.videoTablet ?? item.video ?? null),
      videoMobile: gift.giftMedia(item.videoMobile ?? item.video ?? null)
    }))
  })),
  discover: gift.GIFT_DISCOVER.map((item) => ({ question: item.q, answer: textParts(item.a) })),
  faq: gift.GIFT_FAQ.map((item) => ({ question: item.q, answer: textParts(item.a) })),
  looks: Object.entries(gift.GIFT_LOOKS).map(([slug, look]) => ({
    slug,
    n: look.n,
    title: look.title,
    text: look.text,
    image: look.image,
    hotspots: look.hotspots.filter((spot) => known.has(spot.product)).map((spot) => ({ x: spot.x, y: spot.y, productId: spot.product })),
    shelfTitle: look.shelfTitle,
    shelfIds: [...new Set((GIFT_SHELF_LISTS[SHELF_BY_LOOK[slug] ?? 'A'] ?? []).filter((id) => known.has(id)))]
  }))
}

// ---- Bilgi tabanı (#/bilgi/<sayfa>) ve Kullanıcı Sözleşmeleri (#/sozlesmeler/<sayfa>) ----
// Metin parçaları tek biçime getirilir: düz yazı (string) ya da { text, to, target, bold }.
//   { b } / { bold }        → kalın yazı
//   { text, help }          → /bilgi/<sayfa>
//   { text, view, param }   → sitenin ilgili sayfası (routeForView)
//   { text, param }         → /sozlesmeler/<sayfa> (sözleşmeler arası bağlantı)
//   { text, target }        → aynı sayfadaki başlığa kaydırma
function convertPart(part) {
  if (typeof part.b === 'string') return { text: part.b, to: null, target: null, bold: true }
  if (typeof part.bold === 'string' && part.text === undefined) return { text: part.bold, to: null, target: null, bold: true }
  const to = part.help ? `/bilgi/${part.help}` : part.view ? routeForView(part.view, part.param) ?? '/' : part.param ? `/sozlesmeler/${part.param}` : null
  return { text: part.text, to, target: part.target ?? null, bold: part.bold === true }
}
const isPart = (value) =>
  typeof value.b === 'string' ||
  (typeof value.bold === 'string' && value.text === undefined) ||
  (typeof value.text === 'string' && ('view' in value || 'help' in value || 'param' in value || 'target' in value))
function rich(value) {
  if (Array.isArray(value)) return value.map(rich)
  if (value && typeof value === 'object') {
    if (isPart(value)) return convertPart(value)
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, rich(item)]))
  }
  return value
}

const help = await load('data/helpCenter.js')
const helpCenter = rich({
  home: help.HELP_HOME,
  nav: help.HELP_NAV,
  sizeCharts: help.SIZE_CHARTS,
  campaigns: help.CAMPAIGNS,
  faqPages: help.FAQ_PAGES,
  contactCards: help.CONTACT_CARDS,
  guideSections: help.GUIDE_SECTIONS
})
const legal = await load('data/agreements.js')
const agreements = rich({ nav: legal.AGREEMENT_NAV, pages: legal.AGREEMENTS })

// ---- Hakkımızda (data/hakkimizda.js veri dosyası) ----
const aboutData = await load('data/hakkimizda.js')
const about = { title: aboutData.ABOUT_TITLE, tagline: aboutData.ABOUT_TAGLINE, timeline: aboutData.ABOUT_TIMELINE, railYears: aboutData.RAIL_YEARS }

// ---- Mağazalar (data/stores.js veri dosyası: orijinal sayfadaki 16 mağaza, aynı sırayla) ----
// API'nin mağaza biçimine çevrilir. Açılış 10:00 kabul edilir; hizmetler örnek bilgidir.
const { STORES } = await load('data/stores.js')
const DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar']
const shops = STORES.map((store) => {
  const outlet = /outlet/i.test(store.name)
  // Adresteki "İlçe/İl" kısmından ilçe adı (bulunamazsa şehir)
  const district = store.address.match(/([A-ZÇĞİÖŞÜ][a-zçğıöşü]+)\s*\/\s*[A-ZÇĞİÖŞÜa-zçğıöşü]/)?.[1] ?? store.city
  return {
    slug: store.id,
    name: store.name,
    type: outlet ? 'outlet' : 'store',
    city: store.city,
    district,
    address: store.address,
    phone: '0850 333 63 87',
    email: store.email,
    lat: store.lat,
    lng: store.lng,
    hours: DAYS.map((day) => ({ day, open: '10:00', close: store.closes })),
    services: outlet ? ['Outlet ürünleri', 'İade ve değişim'] : ['Online sipariş teslim noktası', 'İade ve değişim']
  }
})

const oldBanners = JSON.parse(readFileSync(join(OUT, 'banners.json'), 'utf8'))
const banners = [...heroBanners, ...oldBanners.filter((banner) => banner.placement !== 'home-hero' && banner.placement !== 'sport')]

const dump = (name, data) => writeFileSync(join(OUT, `${name}.json`), JSON.stringify(data, null, 2) + '\n', 'utf8')
dump('products', products)
dump('collections', collections)
dump('categories', categories)
dump('brands', brands)
dump('campaigns', campaigns)
dump('content-pages', contentPages)
dump('banners', banners)
dump('gift-guide', giftGuide)
// Bilgi sayfaları API'ye gerek duymadan derleme sırasında üretilir (SSG); bu yüzden content/ klasörüne yazılır
const dumpContent = (name, data) => writeFileSync(resolve('content', `${name}.json`), JSON.stringify(data, null, 2) + '\n', 'utf8')
dumpContent('help-center', helpCenter)
dumpContent('agreements', agreements)
dumpContent('about', about)
dump('shops', shops)
console.log(
  `${products.length} ürün, ${collections.length} liste sayfası, ${categories.length} kategori, ${brands.length} seri, ` +
    `${campaigns.length} kampanya, ${contentPages.length} içerik sayfası, ${heroBanners.length} ana sayfa slaytı yazıldı.`
)

// ---- görsel ve videolar ----
for (const folder of ['images', 'videos']) {
  const from = resolve(SRC, '..', 'public', folder)
  if (!existsSync(from)) {
    console.log(`Uyarı: ${from} bulunamadı, ${folder} kopyalanmadı.`)
    continue
  }
  cpSync(from, resolve('public', folder), { recursive: true })
  console.log(`${folder} klasörü public/${folder} altına kopyalandı.`)
}
