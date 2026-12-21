// Git geçmişi oluşturucu.
// Proje dosyalarını mimari sırayla (tipler → API → atomlar → … → sayfalar → belgeler) anlamlı
// parçalara bölüp her parçayı ayrı bir commit olarak kaydeder. Commit'ler senin git kimliğinle
// atılır; yapay zeka katkısı her commit'e "Co-authored-by" satırıyla açıkça yazılır.
// Kullanım: 3-GIT-GECMISI-OLUSTUR.bat ya da `npm run git:gecmis`
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createInterface } from 'node:readline/promises'
import { stdin, stdout } from 'node:process'

const AI_TRAILER = 'Co-authored-by: Claude <noreply@anthropic.com>'

/** @type {Array<[string, string[]]>} [commit mesajı, dosyalar] */
const PLAN = [
  ['chore: Nuxt 3 + TypeScript (strict) proje iskeleti', ['package.json', 'tsconfig.json', '.gitignore', '.gitattributes']],
  ['docs: AGENTS.md ile yapay zeka ajanı kurallarını tanımla', ['AGENTS.md']],
  ['chore: ortam değişkenleri için .env.example ekle', ['.env.example']],
  ['feat(config): routeRules ile SSR/SSG/CSR dağılımı ve runtimeConfig', ['nuxt.config.ts']],
  ['feat(types): ürün, kategori ve seri (marka) tipleri', ['types/product.ts', 'types/category.ts', 'types/brand.ts']],
  ['feat(types): sepet, sipariş, adres ve ödeme adımı tipleri', ['types/cart.ts', 'types/order.ts', 'types/address.ts', 'types/checkout.ts']],
  ['feat(types): kullanıcı, yorum, kampanya, mağaza ve içerik tipleri', ['types/user.ts', 'types/review.ts', 'types/campaign.ts', 'types/shop.ts', 'types/content.ts']],
  ['feat(types): API yanıtı, sorgu ve arayüz tipleri', ['types/api.ts', 'types/ui.ts', 'types/index.ts']],
  ['feat(data): deterministik örnek veri üreticisi (Python)', ['scripts/generate-data.py']],
  ['feat(data): 124 ürün, 12 kategori ve 8 seri örnek verisi', ['server-api/data/products.json', 'server-api/data/categories.json', 'server-api/data/brands.json']],
  [
    'feat(data): kampanya, banner, mağaza, kargo, SSS ve içerik verileri',
    [
      'server-api/data/campaigns.json',
      'server-api/data/banners.json',
      'server-api/data/shops.json',
      'server-api/data/shipping.json',
      'server-api/data/faq.json',
      'server-api/data/sports.json',
      'server-api/data/gift-guide.json'
    ]
  ],
  ['feat(api): tutarlı hata yapısı, istek yardımcıları ve JSON veri yükleyici', ['server-api/tsconfig.json', 'server-api/lib/errors.ts', 'server-api/lib/http.ts', 'server-api/lib/db.ts']],
  ['feat(api): katalog filtreleme, sıralama, sayfalama ve facet mantığı', ['server-api/lib/catalog.ts']],
  ['feat(api): ürün ve sahne görselleri için SVG yer tutucu üreticisi', ['server-api/lib/svg.ts']],
  ['feat(api): ürün listeleme, detay, varyant ve benzer ürün uçları', ['server-api/routes/products.ts']],
  ['feat(api): kategori ve seri uçları', ['server-api/routes/taxonomy.ts']],
  ['feat(api): kampanya ve banner uçları', ['server-api/routes/marketing.ts']],
  ['feat(api): arama ve arama önerisi uçları', ['server-api/routes/search.ts']],
  ['feat(api): mağaza listeleme ve detay uçları', ['server-api/routes/shops.ts']],
  ['feat(api): SSS, kargo, spor ve hediye rehberi içerik uçları', ['server-api/routes/content.ts']],
  ['feat(api): üretilmiş görselleri sunan medya uçları', ['server-api/routes/media.ts']],
  ['feat(api): CORS, JSON 404 ve merkezi hata yönetimiyle Express uygulaması', ['server-api/app.ts', 'server-api/index.ts']],
  ['test(api): katalog mantığı için Vitest testleri', ['tests/catalog.test.ts']],
  ['feat(utils): fiyat/tarih biçimlendirme ve tarayıcı depolama yardımcıları', ['utils/format.ts', 'utils/storage.ts', 'tests/format.test.ts']],
  ['feat(utils): form doğrulama kuralları ve testleri', ['utils/validation.ts', 'tests/validation.test.ts']],
  ['feat(utils): URL sorgusu ile ürün sorgusu dönüşümleri ve testleri', ['utils/productQuery.ts', 'tests/productQuery.test.ts']],
  ['feat(utils): kargo ücreti ve kart alanı biçimlendirme, testleri', ['utils/checkout.ts', 'tests/checkout.test.ts']],
  ['feat(utils): menü/footer bağlantıları ve il listesi', ['utils/navigation.ts', 'utils/cities.ts']],
  ['style: tasarım değişkenleri, sayfa/çekmece geçişleri ve favicon', ['assets/css/main.css', 'public/favicon.svg']],
  ['feat(atoms): AppIcon, AppButton ve AppLogo', ['components/atoms/AppIcon.vue', 'components/atoms/AppButton.vue', 'components/atoms/AppLogo.vue']],
  [
    'feat(atoms): form atomları (input, select, textarea, checkbox, radio)',
    ['components/atoms/AppInput.vue', 'components/atoms/AppSelect.vue', 'components/atoms/AppTextarea.vue', 'components/atoms/AppCheckbox.vue', 'components/atoms/AppRadio.vue']
  ],
  [
    'feat(atoms): rozet, etiket, fiyat, puan ve renk örneği atomları',
    ['components/atoms/AppBadge.vue', 'components/atoms/AppTag.vue', 'components/atoms/AppPrice.vue', 'components/atoms/AppRating.vue', 'components/atoms/AppColorSwatch.vue']
  ],
  [
    'feat(atoms): görsel, iskelet, yükleniyor ve başlık atomları',
    ['components/atoms/AppImage.vue', 'components/atoms/AppSkeleton.vue', 'components/atoms/AppSpinner.vue', 'components/atoms/AppHeading.vue']
  ],
  [
    'feat(molecules): form alanı, arama kutusu, adet seçici ve sıralama',
    ['components/molecules/FormField.vue', 'components/molecules/SearchBar.vue', 'components/molecules/QuantitySelector.vue', 'components/molecules/SortSelect.vue']
  ],
  [
    'feat(molecules): ürün kartı, fiyat ve puan özeti',
    ['components/molecules/ProductPrice.vue', 'components/molecules/ProductCard.vue', 'components/molecules/ProductCardSkeleton.vue', 'components/molecules/RatingSummary.vue']
  ],
  [
    'feat(molecules): beden/renk seçimi, konum yolu, sayfalama ve filtre grubu',
    [
      'components/molecules/SizeSelector.vue',
      'components/molecules/ColorSelector.vue',
      'components/molecules/Breadcrumb.vue',
      'components/molecules/Pagination.vue',
      'components/molecules/FilterGroup.vue'
    ]
  ],
  [
    'feat(molecules): çekmece, modal, akordeon ve bölüm başlığı kabukları',
    ['components/molecules/BaseDrawer.vue', 'components/molecules/BaseModal.vue', 'components/molecules/AccordionItem.vue', 'components/molecules/SectionHeader.vue']
  ],
  ['feat(molecules): boş durum, hata durumu ve bildirim mesajı', ['components/molecules/EmptyState.vue', 'components/molecules/ErrorState.vue', 'components/molecules/ToastMessage.vue']],
  [
    'feat(molecules): sepet satırı, sipariş tutarları, sipariş kartı ve adım göstergesi',
    [
      'components/molecules/CartItemRow.vue',
      'components/molecules/OrderTotals.vue',
      'components/molecules/OrderCard.vue',
      'components/molecules/OrderTimeline.vue',
      'components/molecules/StepIndicator.vue'
    ]
  ],
  [
    'feat(molecules): adres, yorum ve mağaza kartları, e-bülten formu',
    ['components/molecules/AddressCard.vue', 'components/molecules/ReviewItem.vue', 'components/molecules/StoreCard.vue', 'components/molecules/NewsletterForm.vue']
  ],
  ['feat(store): ui store (çekmece, modal, bildirim, çerez onayı)', ['stores/ui.ts']],
  ['feat(store): auth store', ['stores/auth.ts']],
  ['feat(store): cart store ve tutar hesapları', ['stores/cart.ts']],
  ['feat(store): favorites store', ['stores/favorites.ts']],
  ['feat(store): catalog ve checkout store\'ları', ['stores/catalog.ts', 'stores/checkout.ts']],
  ['feat(composables): tipli API istemcisi ve ürün verisi composable\'ları', ['composables/useApi.ts', 'composables/useProducts.ts', 'composables/useProduct.ts']],
  [
    'feat(composables): sepet, favori, bildirim, debounce ve kırılım noktası',
    ['composables/useCart.ts', 'composables/useFavorites.ts', 'composables/useToast.ts', 'composables/useDebounce.ts', 'composables/useBreakpoint.ts']
  ],
  ['feat(composables): form doğrulama ve SEO composable\'ları', ['composables/useFormValidation.ts', 'composables/usePageSeo.ts']],
  ['feat(firebase): Auth + Firestore servis katmanı ve ortak sözleşme', ['services/contracts.ts', 'services/firebase/errors.ts', 'services/firebase/index.ts']],
  ['feat(firebase): Firestore güvenlik kuralları', ['firestore.rules', 'firestore.indexes.json', 'firebase.json']],
  ['feat(demo): Firebase yapılandırılmadığında çalışan demo veri katmanı', ['services/local/index.ts']],
  ['feat(composables): useServices ve useAuth', ['composables/useServices.ts', 'composables/useAuth.ts']],
  ['feat(plugins): firebase.client ve oturum (sepet/favori eşitleme) eklentileri', ['plugins/firebase.client.ts', 'plugins/session.client.ts']],
  ['feat(firebase): test kullanıcısı ve örnek sipariş için seed betiği', ['scripts/seed-firebase.ts']],
  ['feat(middleware): auth, guest, cart-not-empty ve checkout-step', ['middleware/auth.ts', 'middleware/guest.ts', 'middleware/cart-not-empty.ts', 'middleware/checkout-step.ts']],
  [
    'feat(organisms): duyuru şeridi, site başlığı, footer ve ana menü',
    ['components/organisms/AnnouncementBar.vue', 'components/organisms/SiteHeader.vue', 'components/organisms/SiteFooter.vue', 'components/organisms/MainMenu.vue']
  ],
  [
    'feat(organisms): arama paneli, mini sepet, hızlı bakış, bildirimler ve çerez onayı',
    [
      'components/organisms/SearchDrawer.vue',
      'components/organisms/MiniCart.vue',
      'components/organisms/QuickViewDrawer.vue',
      'components/organisms/ToastContainer.vue',
      'components/organisms/CookieBanner.vue',
      'components/organisms/AppOverlays.vue'
    ]
  ],
  [
    'feat(organisms): giriş, adres ve beden tablosu pencereleri',
    [
      'components/organisms/LoginForm.vue',
      'components/organisms/LoginModal.vue',
      'components/organisms/AddressForm.vue',
      'components/organisms/AddressModal.vue',
      'components/organisms/SizeGuideModal.vue'
    ]
  ],
  ['feat(organisms): filtre paneli ve URL ile eşlenen ürün listeleme', ['components/organisms/FilterPanel.vue', 'components/organisms/ProductGrid.vue', 'components/organisms/ProductListing.vue']],
  [
    'feat(organisms): ana sayfa bölümleri (slayt, kategoriler, ürün şeridi, tanıtımlar)',
    ['components/organisms/HeroCarousel.vue', 'components/organisms/CategoryTiles.vue', 'components/organisms/ProductRail.vue', 'components/organisms/PromoGrid.vue']
  ],
  [
    'feat(organisms): ürün galerisi, satın alma paneli, açıklamalar ve yorumlar',
    ['components/organisms/ProductGallery.vue', 'components/organisms/ProductBuyBox.vue', 'components/organisms/ProductDetails.vue', 'components/organisms/ReviewSection.vue']
  ],
  ['feat(organisms): ödeme özeti, kart formu ve ödeme adım göstergesi', ['components/organisms/CheckoutSummary.vue', 'components/organisms/PaymentForm.vue', 'components/organisms/CheckoutSteps.vue']],
  [
    'feat(organisms): mağaza bulucu, hesap menüsü, statik içerik, sporcular ve favoriler',
    [
      'components/organisms/StoreLocator.vue',
      'components/organisms/AccountSidebar.vue',
      'components/organisms/StaticContent.vue',
      'components/organisms/AthleteCarousel.vue',
      'components/organisms/FavoritesList.vue'
    ]
  ],
  ['feat(layouts): default, account, auth ve checkout şablonları, uygulama kabuğu', ['layouts/default.vue', 'layouts/account.vue', 'layouts/auth.vue', 'layouts/checkout.vue', 'app.vue']],
  ['feat(pages): 404 ve genel hata sayfası', ['error.vue', 'pages/[...slug].vue']],
  ['feat(pages): ana sayfa (SSR)', ['pages/index.vue']],
  ['feat(pages): kategori listeleme ve arama sonuçları (SSR)', ['pages/kategori/[slug].vue', 'pages/arama.vue']],
  ['feat(pages): ürün detay sayfası ve yapılandırılmış veri (JSON-LD)', ['pages/urun/[id].vue']],
  ['feat(pages): seri ve kampanya sayfaları', ['pages/marka/index.vue', 'pages/marka/[slug].vue', 'pages/kampanya/index.vue', 'pages/kampanya/[slug].vue']],
  [
    'feat(pages): mağaza bulucu, spor ve hediye rehberi sayfaları',
    ['pages/magazalar/index.vue', 'pages/magazalar/[slug].vue', 'pages/spor/[slug].vue', 'pages/hediye-rehberi/index.vue', 'pages/hediye-rehberi/[slug].vue']
  ],
  ['feat(pages): sepet sayfası (CSR)', ['pages/sepet.vue']],
  ['feat(pages): adres → kargo → kart ödeme akışı (iç içe rota)', ['pages/odeme.vue', 'pages/odeme/index.vue', 'pages/odeme/adres.vue', 'pages/odeme/kargo.vue', 'pages/odeme/kart.vue']],
  ['feat(pages): sipariş onay sayfası', ['pages/siparis-onay/[id].vue']],
  ['feat(pages): giriş, kayıt ve parola sıfırlama', ['pages/giris.vue', 'pages/kayit.vue', 'pages/sifremi-unuttum.vue']],
  ['feat(pages): hesabım (iç içe rota) ve profil formu', ['pages/hesabim.vue', 'pages/hesabim/index.vue']],
  [
    'feat(pages): siparişlerim, adreslerim, favorilerim ve yorumlarım',
    [
      'pages/hesabim/siparislerim/index.vue',
      'pages/hesabim/siparislerim/[id].vue',
      'pages/hesabim/adreslerim.vue',
      'pages/hesabim/favorilerim.vue',
      'pages/hesabim/yorumlarim.vue',
      'pages/favoriler.vue'
    ]
  ],
  [
    'feat(pages): statik bilgilendirme ve yasal sayfalar (SSG)',
    [
      'content/static-pages.ts',
      'pages/hakkimizda.vue',
      'pages/gizlilik-politikasi.vue',
      'pages/kullanim-kosullari.vue',
      'pages/iade-ve-degisim.vue',
      'pages/cerez-politikasi.vue',
      'pages/kvkk-aydinlatma.vue',
      'pages/mesafeli-satis-sozlesmesi.vue',
      'pages/uyelik-sozlesmesi.vue',
      'pages/surdurulebilirlik.vue',
      'pages/vegan.vue'
    ]
  ],
  ['feat(pages): SSS, iletişim, sipariş takibi ve ülke seçimi', ['pages/sss.vue', 'pages/iletisim.vue', 'pages/siparis-takibi.vue', 'pages/ulke-secimi.vue']],
  ['docs: README (seçim gerekçesi, kurulum, render tablosu, sayfa listesi)', ['README.md']],
  ['docs: Firebase kurulum rehberi', ['FIREBASE-KURULUM.md']],
  ['docs: AI-LOG yapay zeka kullanım günlüğü', ['AI-LOG.md']],
  ['docs: kısa rapor ve sözlü savunma notları', ['RAPOR.md', 'SAVUNMA.md']],
  [
    'chore: Windows kurulum, çalıştırma ve git betikleri',
    [
      '1-KURULUM-VE-KONTROL.bat',
      '2-BASLAT.bat',
      '3-GIT-GECMISI-OLUSTUR.bat',
      '4-GITHUB-YUKLE.bat',
      'FIREBASE-ORNEK-VERI.bat',
      'scripts/git-gecmisi.mjs',
      'scripts/github-yukle.mjs'
    ]
  ]
]

function git(args, options = {}) {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], ...options }).trim()
}

function gitOk(args) {
  try {
    execFileSync('git', args, { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

async function ask(rl, question) {
  return (await rl.question(question)).trim()
}

async function main() {
  try {
    git(['--version'])
  } catch {
    console.error('\n[HATA] Git bulunamadı. https://git-scm.com/download/win adresinden Git\'i kurup bu dosyayı tekrar çalıştır.')
    process.exitCode = 1
    return
  }

  if (existsSync('.git') && gitOk(['rev-parse', '--verify', 'HEAD'])) {
    const count = git(['rev-list', '--count', 'HEAD'])
    console.log(`\nBu klasörde zaten bir git geçmişi var (${count} commit). Tekrar oluşturulmadı.`)
    console.log('Yeni değişiklikleri kaydetmek için: git add -A ardından git commit -m "mesaj"')
    return
  }

  if (!existsSync('.git')) {
    if (!gitOk(['init', '-b', 'main'])) {
      git(['init'])
      git(['symbolic-ref', 'HEAD', 'refs/heads/main'])
    }
  }
  git(['config', 'core.autocrlf', 'false'])
  git(['config', 'core.quotepath', 'false'])

  // Commit'ler öğrencinin kendi kimliğiyle atılır
  let name = ''
  let email = ''
  try {
    name = git(['config', 'user.name'])
  } catch {}
  try {
    email = git(['config', 'user.email'])
  } catch {}
  if (!name || !email) {
    const rl = createInterface({ input: stdin, output: stdout })
    console.log('\nCommit\'lerde görünecek git kimliğin henüz ayarlanmamış.')
    console.log('GitHub\'a yükleyeceksen e-posta, GitHub hesabındaki e-posta ile aynı olmalı.\n')
    while (!name) name = await ask(rl, 'Adın Soyadın: ')
    while (!/^\S+@\S+\.\S+$/.test(email)) email = await ask(rl, 'E-posta adresin: ')
    rl.close()
    git(['config', 'user.name', name])
    git(['config', 'user.email', email])
  }

  console.log(`\nGit geçmişi oluşturuluyor (yazar: ${name})...\n`)
  let made = 0
  for (const [message, files] of PLAN) {
    const present = files.filter((file) => existsSync(file))
    if (!present.length) continue
    git(['--literal-pathspecs', 'add', '--', ...present])
    if (gitOk(['diff', '--cached', '--quiet'])) continue
    git(['commit', '-q', '-m', message, '-m', AI_TRAILER])
    made += 1
    console.log(`  ${String(made).padStart(2, '0')}. ${message}`)
  }

  // Plana girmeyen dosya kaldıysa (ör. sonradan eklenen) tek commit'te topla
  git(['add', '-A'])
  if (!gitOk(['diff', '--cached', '--quiet'])) {
    git(['commit', '-q', '-m', 'chore: kalan proje dosyaları', '-m', AI_TRAILER])
    made += 1
    console.log(`  ${String(made).padStart(2, '0')}. chore: kalan proje dosyaları`)
  }

  const total = git(['rev-list', '--count', 'HEAD'])
  console.log(`\nTamamlandı: ${total} commit oluşturuldu. Sıradaki adım: 4-GITHUB-YUKLE.bat`)
}

main().catch((error) => {
  console.error('\n[HATA]', error instanceof Error ? error.message : error)
  process.exitCode = 1
})
