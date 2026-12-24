// Nuxt yapılandırması — render modu dağılımı (routeRules) README'deki tabloyla aynıdır.
import { readFileSync } from 'node:fs'

// Veri dosyalarından aktarılan bilgi tabanı ve sözleşme sayfalarının adları (prerender listesi için)
const readJson = <T>(path: string): T => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf-8')) as T
const HELP_SLUGS = readJson<{ nav: Array<{ slug: string; children?: Array<{ slug: string }> }> }>('./content/help-center.json').nav.flatMap(
  (item) => [item.slug, ...(item.children ?? []).map((child) => child.slug)]
)
const AGREEMENT_SLUGS = readJson<{ nav: Array<{ slug: string }> }>('./content/agreements.json').nav.map((item) => item.slug)

// SSR: SEO ve ilk yükleme hızı gereken, içeriği sık değişen herkese açık sayfalar
const SSR_ROUTES = [
  '/',
  '/kategori/**',
  '/koleksiyon/**',
  '/urun/**',
  '/arama',
  '/marka',
  '/marka/**',
  '/kampanya',
  '/kampanya/**',
  '/magazalar',
  '/magazalar/**',
  '/spor/**',
  '/hediye-rehberi',
  '/hediye-rehberi/**'
]

// SSG (prerender): içeriği nadiren değişen bilgilendirme sayfaları — build sırasında HTML üretilir
const STATIC_ROUTES = [
  '/hakkimizda',
  '/sss',
  '/iletisim',
  '/gizlilik-politikasi',
  '/kullanim-kosullari',
  '/iade-ve-degisim',
  '/cerez-politikasi',
  '/kvkk-aydinlatma',
  '/mesafeli-satis-sozlesmesi',
  '/uyelik-sozlesmesi',
  '/surdurulebilirlik',
  '/vegan',
  '/siparis-takibi',
  '/ulke-secimi',
  '/teslimat-ve-kargo',
  '/kampanya-kosullari',
  '/islem-rehberi',
  '/beden-tablosu',
  '/on-bilgilendirme-formu',
  // Bilgi tabanı (/bilgi/<sayfa>) ve Kullanıcı Sözleşmeleri (/sozlesmeler/<sayfa>)
  ...HELP_SLUGS.map((slug) => `/bilgi/${slug}`),
  ...AGREEMENT_SLUGS.map((slug) => `/sozlesmeler/${slug}`)
]

// CSR (ssr: false): kullanıcıya özel, giriş gerektiren ya da tarayıcı verisine bağlı sayfalar
const CSR_ROUTES = [
  '/sepet',
  '/odeme',
  '/odeme/**',
  '/siparis-onay/**',
  '/hesabim',
  '/hesabim/**',
  '/favoriler',
  '/giris',
  '/kayit',
  '/sifremi-unuttum'
]

// Katalog API'si (Express, port 3001) tarayıcıya aynı kökenden sunulur: /api ve /media istekleri
// Nitro tarafından API'ye aktarılır (proxy). Böylece tarayıcıda CORS gerekmez ve SSR de aynı adresi kullanır.
const API_ORIGIN = process.env.API_ORIGIN || 'http://localhost:3001'

type RouteRule = { ssr?: boolean; prerender?: boolean; proxy?: string; headers?: Record<string, string> }

// Yayında görsel ve videolar tarayıcıda bir hafta saklanır (geliştirmede değişen görsel hemen görünsün diye kapalı)
const MEDIA_CACHE: Record<string, RouteRule> =
  process.env.NODE_ENV === 'production'
    ? Object.fromEntries(['/images/**', '/videos/**'].map((path) => [path, { headers: { 'cache-control': 'public, max-age=604800' } }]))
    : {}

const routeRules: Record<string, RouteRule & { redirect?: string }> = {
  ...MEDIA_CACHE,
  '/bilgi': { redirect: '/bilgi/iletisim' },
  '/sozlesmeler': { redirect: '/sozlesmeler/kvkk-aydinlatma-metni' },
  '/api/**': { proxy: `${API_ORIGIN}/api/**` },
  '/media/**': { proxy: `${API_ORIGIN}/media/**` },
  ...Object.fromEntries(SSR_ROUTES.map((path) => [path, { ssr: true }])),
  ...Object.fromEntries(STATIC_ROUTES.map((path) => [path, { prerender: true }])),
  ...Object.fromEntries(CSR_ROUTES.map((path) => [path, { ssr: false }]))
}

export default defineNuxtConfig({
  compatibilityDate: '2025-01-15',
  devtools: { enabled: false },

  modules: ['@pinia/nuxt'],
  pinia: { storesDirs: ['./stores/**'] },

  typescript: { strict: true, typeCheck: false },

  // atoms/molecules/organisms klasörleri önek olmadan kullanılır: <AppButton>, <ProductCard>, <SiteHeader>
  components: [{ path: '~/components', pathPrefix: false }],

  css: [
    // Orijinaldeki Vans yazı tipine en yakın, SIL Open Font License ile serbestçe kullanılabilen yazı tipleri (projeden sunulur):
    // Hanken Grotesk gövde metni, Barlow Semi Condensed büyük başlıklar için
    '@fontsource-variable/hanken-grotesk/index.css',
    '@fontsource/barlow-semi-condensed/500.css',
    '@fontsource/barlow-semi-condensed/600.css',
    '@fontsource/barlow-semi-condensed/700.css',
    '~/assets/css/main.css'
  ],

  // Sayfa kodları bağlantı ekranda görününce değil, üzerine gelinince ya da dokununca önceden indirilir
  experimental: { defaults: { nuxtLink: { prefetch: true, prefetchOn: { visibility: false, interaction: true } } } },

  hooks: {
    // Dinamik parçalar (Firebase SDK gibi) önceden indirilmez; yalnızca gerektiğinde yüklenir
    'build:manifest': (manifest) => {
      for (const file of Object.values(manifest)) file.dynamicImports = []
    }
  },

  app: {
    head: {
      htmlAttrs: { lang: 'tr' },
      title: 'Vans Türkiye',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#262424' }
      ],
      // Kayıtlı karanlık tema ilk boyamadan önce uygulanır; sayfa açılırken beyaz parlama olmaz
      script: [{ innerHTML: "try{if((localStorage.getItem('vk-theme')||'').includes('dark'))document.documentElement.dataset.theme='dark'}catch(e){}" }],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }
      ]
    },
    pageTransition: { name: 'page', mode: 'out-in' }
  },

  runtimeConfig: {
    public: {
      // Göreli adresler: istekler Nuxt sunucusu üzerinden API'ye aktarılır (yukarıdaki proxy kuralları)
      apiPath: '/api',
      mediaPath: '',
      siteUrl: 'http://localhost:3000',
      firebaseApiKey: '',
      firebaseAuthDomain: '',
      firebaseProjectId: '',
      firebaseStorageBucket: '',
      firebaseMessagingSenderId: '',
      firebaseAppId: ''
    }
  },

  routeRules,

  nitro: {
    // JS/CSS dosyaları gzip ve brotli ile sıkıştırılmış olarak sunulur
    compressPublicAssets: true,
    prerender: {
      // Statik sayfalar API'ye ihtiyaç duymaz; bağlantı taraması kapalı tutulur ki
      // `nuxt generate` Express API çalışmıyorken de hatasız tamamlansın.
      crawlLinks: false,
      routes: STATIC_ROUTES,
      failOnError: false
    }
  }
})
