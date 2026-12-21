// Git geçmişini düzenler: mevcut son hâli (dosyaların içeriği değişmeden) mimari sırayla anlamlı
// commit'lere böler ve eski geçmişin yerine koyar.
//
// Ne yapar:
//   1. Kaydedilmemiş değişiklikleri (varsa) son hâle ekler; .gitignore'daki dosyalar (.env) eklenmez.
//   2. Eski geçmişi yerel "yedek-eski-gecmis" dalına yedekler (GitHub'a gönderilmez).
//   3. Dosyaları aşağıdaki PLAN sırasıyla yeni commit'lere böler. Her commit senin git kimliğinle atılır,
//      tarihleri bugündür; yapay zeka katkısı her commit'te "Co-authored-by" satırıyla yazılır.
//   4. Yeni geçmişin son hâlinin eskisiyle birebir aynı olduğunu doğrular; değilse hiçbir şeyi değiştirmeden durur.
//   5. Onay ister ve main dalını GitHub'a zorla gönderir (--force-with-lease).
// Geri almak için: git reset --hard yedek-eski-gecmis
//
// Kullanım: 5-GECMISI-DUZENLE.bat  (deneme için: node scripts/gecmisi-duzenle.mjs --gonderme)
import { execFileSync } from 'node:child_process'
import { createInterface } from 'node:readline/promises'
import { stdin, stdout } from 'node:process'

const AI_TRAILER = 'Co-authored-by: Claude <noreply@anthropic.com>'
const BACKUP = 'yedek-eski-gecmis'
const TEMP = 'yeni-gecmis'
const NO_PUSH = process.argv.includes('--gonderme')

const git = (args, input) =>
  execFileSync('git', args, { encoding: 'utf8', input, stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'pipe'], maxBuffer: 64 * 1024 * 1024 }).trim()

// Eşleştirme yardımcıları
const is = (...names) => (file) => names.includes(file)
const under = (...dirs) => (file) => dirs.some((dir) => file.startsWith(dir))
const comp = (layer, ...names) => is(...names.map((name) => `components/${layer}/${name}.vue`))
const page = (...names) => is(...names.map((name) => `pages/${name}.vue`))

/** @type {Array<[string, (file: string) => boolean]>} [commit mesajı, dosya eşleştirici] — sıra önemlidir */
const PLAN = [
  ['chore: Nuxt 3 + TypeScript (strict) proje iskeleti', is('package.json', 'package-lock.json', 'tsconfig.json', '.gitignore', '.gitattributes', 'app.vue')],
  ['docs: AGENTS.md ile yapay zeka ajanı kurallarını tanımla', is('AGENTS.md')],
  ['chore: ortam değişkenleri için .env.example ekle', is('.env.example')],
  ['feat(config): routeRules ile SSR/SSG/CSR dağılımı ve runtimeConfig', is('nuxt.config.ts')],
  ['feat(types): ürün, kategori ve seri tipleri', is('types/product.ts', 'types/category.ts', 'types/brand.ts')],
  ['feat(types): sepet, sipariş, adres ve ödeme adımı tipleri', is('types/cart.ts', 'types/order.ts', 'types/address.ts', 'types/checkout.ts')],
  ['feat(types): kullanıcı, yorum, kampanya ve mağaza tipleri', is('types/user.ts', 'types/review.ts', 'types/campaign.ts', 'types/shop.ts')],
  ['feat(types): içerik sayfaları, API yanıtı ve arayüz tipleri', under('types/')],
  ['feat(api): tutarlı hata yapısı, istek yardımcıları ve JSON veri yükleyici', is('server-api/tsconfig.json', 'server-api/lib/errors.ts', 'server-api/lib/http.ts', 'server-api/lib/db.ts')],
  ['feat(api): katalog filtreleme, sıralama, sayfalama ve facet mantığı', is('server-api/lib/catalog.ts')],
  ['feat(api): görseli olmayan ürünler için SVG yer tutucu', is('server-api/lib/svg.ts')],
  ['feat(api): ürün listeleme, detay, varyant ve benzer ürün uçları', is('server-api/routes/products.ts')],
  ['feat(api): kategori, seri ve liste sayfası uçları', is('server-api/routes/taxonomy.ts')],
  ['feat(api): kampanya ve banner uçları', is('server-api/routes/marketing.ts')],
  ['feat(api): arama ve arama önerisi uçları', is('server-api/routes/search.ts')],
  ['feat(api): mağaza listeleme ve detay uçları', is('server-api/routes/shops.ts')],
  ['feat(api): SSS, kargo, spor sayfası ve hediye rehberi uçları', is('server-api/routes/content.ts')],
  ['feat(api): medya uçları', is('server-api/routes/media.ts')],
  ['feat(api): CORS, JSON 404 ve merkezi hata yönetimiyle Express uygulaması', under('server-api/app.ts', 'server-api/index.ts')],
  ['feat(data): ürün, kategori ve seri verisi', is('server-api/data/products.json', 'server-api/data/categories.json', 'server-api/data/brands.json')],
  ['feat(data): liste sayfaları, kampanyalar ve ana sayfa slaytları', is('server-api/data/collections.json', 'server-api/data/campaigns.json', 'server-api/data/banners.json')],
  ['feat(data): spor sayfaları, hediye rehberi, mağaza, kargo ve SSS verileri', under('server-api/data/')],
  ['feat(data): katalog ve içerik verisini üreten betikler', is('scripts/import-first-project.mjs', 'ILK-ODEV-AKTAR.bat', 'scripts/generate-data.py', 'scripts/assign-photos.py')],
  ['test(api): katalog mantığı için Vitest testleri', is('tests/catalog.test.ts')],
  ['feat(utils): fiyat/tarih biçimlendirme ve tarayıcı depolama yardımcıları', is('utils/format.ts', 'utils/storage.ts', 'tests/format.test.ts')],
  ['feat(utils): form doğrulama kuralları ve testleri', is('utils/validation.ts', 'tests/validation.test.ts')],
  ['feat(utils): URL sorgusu ile ürün sorgusu dönüşümleri ve testleri', is('utils/productQuery.ts', 'tests/productQuery.test.ts')],
  ['feat(utils): kargo ücreti ve kart alanı yardımcıları, testleri', is('utils/checkout.ts', 'tests/checkout.test.ts')],
  ['feat(utils): menü ve footer bağlantıları, il listesi ve beden yardımcıları', under('utils/')],
  ['style: tasarım değişkenleri, sayfa geçişleri ve favicon', is('assets/css/main.css', 'public/favicon.svg')],
  ['feat(assets): logo, kampanya ve kategori görselleri', (file) => file.startsWith('public/images/') && !file.slice('public/images/'.length).includes('/')],
  ['feat(assets): kadın, erkek ve çocuk ürün görselleri', (file) => /^public\/images\/(kadin|erkek|cocuk|products)/.test(file)],
  ['feat(assets): koleksiyon ve özel seri ürün görselleri', (file) => /^public\/images\/(cok-satan|yeni-gelen|vans|kisa|kpop|music|pringle|rowan|aod|arama|era|half-cab|bmx-proof)/.test(file)],
  ['feat(assets): kaykay, BMX, snow ve sörf sayfası görselleri', (file) => /^public\/images\/(kaykay|skate|bmx|snow|sorf|surf|progress|super-standard)/.test(file)],
  ['feat(assets): hediye rehberi, hakkımızda, sürdürülebilirlik ve vegan görselleri', under('public/images/')],
  ['feat(assets): ana sayfa ve spor sayfası videoları', under('public/videos/')],
  ['feat(atoms): AppIcon, AppButton ve AppLogo', comp('atoms', 'AppIcon', 'AppButton', 'AppLogo')],
  ['feat(atoms): form atomları (input, select, textarea, checkbox, radio)', comp('atoms', 'AppInput', 'AppSelect', 'AppTextarea', 'AppCheckbox', 'AppRadio')],
  ['feat(atoms): rozet, etiket, fiyat, puan ve renk örneği atomları', comp('atoms', 'AppBadge', 'AppTag', 'AppPrice', 'AppRating', 'AppColorSwatch')],
  ['feat(atoms): görsel, video, iskelet, yükleniyor ve başlık atomları', under('components/atoms/')],
  ['feat(molecules): form alanı, arama kutusu, adet seçici ve sıralama', comp('molecules', 'FormField', 'SearchBar', 'QuantitySelector', 'SortSelect')],
  ['feat(molecules): ürün kartı, fiyat ve puan özeti', comp('molecules', 'ProductPrice', 'ProductCard', 'ProductCardSkeleton', 'RatingSummary')],
  ['feat(molecules): beden/renk seçimi, konum yolu, "Daha Fazla Göster" ve filtre grubu', comp('molecules', 'SizeSelector', 'ColorSelector', 'Breadcrumb', 'LoadMore', 'FilterGroup')],
  ['feat(molecules): çekmece, modal, akordeon, bildirim ve durum ekranları', comp('molecules', 'BaseDrawer', 'BaseModal', 'AccordionItem', 'ToastMessage', 'EmptyState', 'ErrorState')],
  ['feat(molecules): sepet satırı, sipariş, adres, mağaza kartı, yorum ve zengin metin', under('components/molecules/')],
  ['feat(composables): API istemcisi, servis erişimi ve SEO', is('composables/useApi.ts', 'composables/useServices.ts', 'composables/usePageSeo.ts')],
  ['feat(composables): sepet, favori, oturum, ürün ve form yardımcıları', under('composables/')],
  ['feat(services): kullanıcı verisi için servis sözleşmesi ve demo modu', is('services/contracts.ts', 'services/local/index.ts')],
  ['feat(services): Firebase Auth + Firestore uygulaması ve güvenlik kuralları', (file) => file.startsWith('services/firebase/') || /^(firebase\.json|firestore\.(rules|indexes\.json))$/.test(file)],
  ['feat(stores): oturum, sepet ve favori store\'ları', is('stores/auth.ts', 'stores/cart.ts', 'stores/favorites.ts')],
  ['feat(stores): katalog, ödeme ve arayüz store\'ları', under('stores/')],
  ['feat(plugins): Firebase istemcisi ve oturum geri yükleme', under('plugins/')],
  ['feat(middleware): giriş, misafir, boş sepet ve ödeme adımı korumaları', under('middleware/')],
  ['feat(layouts): varsayılan, hesap, giriş ve ödeme şablonları', under('layouts/')],
  ['feat(organisms): site başlığı, menü, duyuru şeridi, footer ve çerez onayı', comp('organisms', 'SiteHeader', 'MainMenu', 'AnnouncementBar', 'SiteFooter', 'CookieBanner', 'AppOverlays', 'ToastContainer')],
  ['feat(organisms): ürün listeleme, ızgara, filtre paneli ve şeritler', comp('organisms', 'ProductListing', 'ProductGrid', 'FilterPanel', 'ProductRail', 'CategoryTiles', 'HeroCarousel', 'PromoGrid')],
  ['feat(organisms): ürün galerisi, satın alma paneli, detaylar, yorumlar ve hızlı bakış', comp('organisms', 'ProductGallery', 'ProductBuyBox', 'ProductDetails', 'ReviewSection', 'QuickViewDrawer', 'SizeGuideModal')],
  ['feat(organisms): mini sepet, arama paneli, giriş formu ve favoriler', comp('organisms', 'MiniCart', 'SearchDrawer', 'LoginForm', 'LoginModal', 'FavoritesList')],
  ['feat(organisms): ödeme adımları, özet, adres ve kart formları, hesap menüsü', comp('organisms', 'CheckoutSteps', 'CheckoutSummary', 'AddressForm', 'AddressModal', 'PaymentForm', 'AccountSidebar')],
  ['feat(organisms): spor sayfası bölümleri (kahraman, kart şeridi, video, sporcular, ürün şeritleri)', comp('organisms', 'ContentSections', 'ContentHero', 'LinkCards', 'VideoBanner', 'AthleteCarousel', 'ProductShelf', 'MediaTrio', 'ProductShowcase', 'ModelCards', 'NewsletterSignup')],
  ['feat(organisms): hediye rehberi ve hediye önerisi görünümleri', comp('organisms', 'GiftGuideView', 'GiftLookView')],
  ['feat(organisms): bilgi tabanı, kullanıcı sözleşmeleri ve statik içerik', comp('organisms', 'HelpCenterView', 'AgreementsView', 'StaticContent', 'InfoPageShell')],
  ['feat(organisms): hakkımızda, sürdürülebilirlik, vegan ve mağaza bulucu', under('components/organisms/')],
  ['feat(content): bilgi tabanı, sözleşme ve hakkımızda metinleri', under('content/')],
  ['feat(pages): ana sayfa, hata sayfası ve eşleşmeyen adresler', (file) => file === 'error.vue' || ['pages/index.vue', 'pages/[...slug].vue'].includes(file)],
  ['feat(pages): kategori, liste sayfası, arama, seri ve kampanya sayfaları', (file) => /^pages\/(kategori|koleksiyon|marka|kampanya)\//.test(file) || file === 'pages/arama.vue'],
  ['feat(pages): ürün detay sayfası', under('pages/urun/')],
  ['feat(pages): kaykay, BMX, snow ve sörf sayfaları', under('pages/spor/')],
  ['feat(pages): hediye rehberi ve hediye önerileri', under('pages/hediye-rehberi/')],
  ['feat(pages): sepet, ödeme adımları ve sipariş onayı', (file) => /^pages\/(sepet|odeme)(\.vue|\/)/.test(file) || file.startsWith('pages/siparis-onay/')],
  ['feat(pages): giriş, kayıt ve parola sıfırlama', page('giris', 'kayit', 'sifremi-unuttum')],
  ['feat(pages): hesabım, siparişlerim, adreslerim, favoriler ve yorumlarım', (file) => /^pages\/(hesabim|favoriler)(\.vue|\/)/.test(file)],
  ['feat(pages): bilgi tabanı, SSS, iletişim, teslimat, iade ve beden tablosu', (file) => file.startsWith('pages/bilgi/') || /^pages\/(sss|iletisim|teslimat-ve-kargo|iade-ve-degisim|kampanya-kosullari|beden-tablosu|islem-rehberi)\.vue$/.test(file)],
  ['feat(pages): kullanıcı sözleşmeleri ve yasal metinler', (file) => file.startsWith('pages/sozlesmeler/') || /^pages\/(kvkk-aydinlatma|mesafeli-satis-sozlesmesi|cerez-politikasi|on-bilgilendirme-formu|uyelik-sozlesmesi|gizlilik-politikasi|kullanim-kosullari)\.vue$/.test(file)],
  ['feat(pages): mağazalar, hakkımızda, sürdürülebilirlik ve vegan', (file) => file.startsWith('pages/magazalar/') || /^pages\/(hakkimizda|surdurulebilirlik|vegan)\.vue$/.test(file)],
  ['feat(pages): sipariş takibi ve ülke seçimi', under('pages/')],
  ['test: içerik sayfalarındaki bağlantı ve ürün testleri', is('tests/content.test.ts')],
  ['chore: Firebase örnek verisi ve ortam betikleri', (file) => /^scripts\/(seed-firebase\.ts|firebase-env\.mjs)$/.test(file) || /^FIREBASE-.*\.bat$/.test(file)],
  ['chore: Windows için kurulum, başlatma ve git betikleri', (file) => /\.bat$/.test(file) || file.startsWith('scripts/')],
  ['docs: README, Firebase kurulum rehberi, rapor ve savunma notları', is('README.md', 'FIREBASE-KURULUM.md', 'RAPOR.md', 'SAVUNMA.md')],
  ['docs: AI-LOG ile yapay zeka kullanım günlüğü', is('AI-LOG.md')]
]

async function main() {
  git(['rev-parse', '--is-inside-work-tree'])
  // Kaydedilmemiş değişiklikler son hâle dahil edilir (.gitignore'daki dosyalar, ör. .env, eklenmez)
  if (git(['status', '--porcelain'])) {
    console.log('Kaydedilmemiş değişiklikler son hâle ekleniyor:')
    console.log(git(['status', '--short']))
    git(['add', '-A'])
    git(['commit', '-q', '-m', 'chore: son düzenlemeler', '-m', AI_TRAILER])
  }
  const branch = git(['rev-parse', '--abbrev-ref', 'HEAD'])
  const oldCount = Number(git(['rev-list', '--count', 'HEAD']))
  const files = git(['ls-files', '-z']).split('\0').filter(Boolean)

  // Dosyaları plana dağıt (her dosya ilk eşleşen adıma gider)
  const left = new Set(files)
  const steps = []
  for (const [message, match] of PLAN) {
    const picked = [...left].filter(match)
    picked.forEach((file) => left.delete(file))
    if (picked.length) steps.push([message, picked])
  }
  if (left.size) steps.push(['chore: kalan yapılandırma dosyaları', [...left]])

  console.log(`Şu anki dal: ${branch}, ${oldCount} commit, ${files.length} dosya.`)
  console.log(`Yeni geçmiş: ${steps.length} commit.\n`)

  // Eski geçmişin yedeği (yalnızca bu bilgisayarda kalır)
  git(['branch', '-f', BACKUP, 'HEAD'])
  try {
    git(['branch', '-D', TEMP])
  } catch {}
  git(['checkout', '-q', '--orphan', TEMP])
  git(['rm', '-r', '-q', '--cached', '.'])

  for (const [message, picked] of steps) {
    git(['--literal-pathspecs', 'add', '--pathspec-from-file=-', '--pathspec-file-nul'], picked.join('\0'))
    git(['commit', '-q', '-m', message, '-m', AI_TRAILER])
    console.log(`  + ${message} (${picked.length} dosya)`)
  }

  // Son hâl eskisiyle birebir aynı mı?
  try {
    git(['diff', '--quiet', BACKUP, TEMP])
  } catch {
    console.error('\n[HATA] Yeni geçmişin son hâli eskisinden farklı çıktı. Hiçbir şey değiştirilmedi; eski dala dönülüyor.')
    git(['checkout', '-q', '-f', branch])
    git(['branch', '-D', TEMP])
    process.exitCode = 1
    return
  }

  git(['branch', '-M', TEMP, branch])
  console.log(`\nYeni geçmiş hazır: ${git(['rev-list', '--count', 'HEAD'])} commit. Dosyalar değişmedi.`)
  console.log(`Eski geçmiş "${BACKUP}" dalında yedeklendi (geri almak için: git reset --hard ${BACKUP}).`)

  if (NO_PUSH) return
  const rl = createInterface({ input: stdin, output: stdout })
  const answer = (await rl.question(`\nGitHub'daki "${branch}" dalının geçmişi bu yeni geçmişle değiştirilecek. Onaylıyorsan "evet" yaz: `)).trim().toLocaleLowerCase('tr')
  rl.close()
  if (answer !== 'evet') {
    console.log('Gönderilmedi. İstediğinde tekrar çalıştırabilir ya da "git push --force-with-lease origin ' + branch + '" yazabilirsin.')
    return
  }
  execFileSync('git', ['push', '--force-with-lease', 'origin', branch], { stdio: 'inherit' })
  console.log('\nTamamlandı.')
}

main().catch((error) => {
  console.error('\n[HATA]', error instanceof Error ? error.message : error)
  process.exitCode = 1
})
