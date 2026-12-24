# Teknik ayrıntılar

Bu dosya [README](../README.md) için ek bilgidir. Projeyi çalıştırmak için okunması gerekmez.

## İçerik kaynağı ve etik kurallar

- Hoca hedef sitenin görsellerinin kullanılmasına izin verdi. Görseller, videolar, metinler ve logo, orijinal siteye göre hazırlanmış veri dosyalarından (`../src/data`, `../public`) bir betikle aktarılır.
  - Aktarma `scripts/veri-aktar.mjs` ile yapılır (`VERI-AKTAR.bat`). Betik `src/data/*.js` veri dosyalarını okur, sayfa adlarını (`#/kadin`, `#/bilgi/sss`) Nuxt rotalarına çevirir ve şu dosyaları üretir:
    - `server-api/data/`: `products.json` (527 ürün), `collections.json` (106 liste sayfası), `categories.json`, `brands.json`, `campaigns.json`, `content-pages.json` (spor sayfaları), `gift-guide.json`, `shops.json` (16 mağaza), `banners.json` (ana sayfa slaytları)
    - `content/`: `help-center.json` (bilgi tabanı), `agreements.json` (kullanıcı sözleşmeleri), `about.json` (Hakkımızda)
  - `public/images` ve `public/videos` klasörleri de aynı betikle kopyalanır. Hediye rehberindeki kart ve kapak videoları orijinal sitedeki gibi Vans CDN adresinden yüklenir.
  - Fiyatlar, stok adetleri, puanlar ve yorum sayıları örnek veridir.
- Hedef sitenin API'lerine istek atılmaz (scraping yoktur).
- API anahtarları yalnızca `.env` / `runtimeConfig` üzerinden okunur. Repoda ve yapay zeka ajanının bağlamında gizli anahtar yoktur.

## Firebase kurulumu

Adım adım anlatım `FIREBASE-KURULUM.md` dosyasında. Kısaca:

1. Firebase'de bir proje oluştur.
2. E-posta/Parola ile girişi aç.
3. Firestore'u oluştur ve `firestore.rules` kurallarını yayımla.
4. Web uygulaması değerlerini `.env` dosyasına yaz.
5. `FIREBASE-ORNEK-VERI.bat` (veya `npm run seed:firebase`) ile test kullanıcısını ve örnek siparişi ekle.

> Ders kuralı gereği Firebase anahtarları yapay zeka ajanıyla paylaşılmaz; bu adımları öğrenci kendisi yapar. `.env` dosyası git'e girmez.

Firestore koleksiyonları:

| Koleksiyon | Belge | Kural |
|---|---|---|
| `users` | `{uid}` profil | Yalnızca sahibi |
| `carts` | `{uid}` sepet satırları | Yalnızca sahibi |
| `favorites` | `{uid}` ürün kimlikleri | Yalnızca sahibi |
| `addresses` | `{id}` + `uid` alanı | Yalnızca sahibi |
| `orders` | `{id}` + `uid` alanı | Sahibi okur ve oluşturur; değiştirilemez, silinemez |
| `guestOrders` | `{id}`, `uid: "misafir"`, `invoice` (bireysel: maskeli T.C. kimlik · kurumsal: firma, vergi dairesi, vergi no) | Üye olmadan verilen siparişler: herkes oluşturabilir, kimse okuyamaz, değiştiremez |
| `reviews` | `{id}` + `uid` alanı | Herkes okur; yalnızca sahibi yazar ve siler; puan 1–5 |

Firebase istemcisi yalnızca tarayıcıda başlatılır (`plugins/firebase.client.ts`).

## Teknoloji

- **Nuxt 3, Vue 3, TypeScript (`strict`)**
  - Bütün bileşenlerde `<script setup lang="ts">` kullanılır; Options API yoktur.
  - Açık `any` kullanılmaz.
  - Tipler `types/` klasöründedir (103 interface/type).
- **Pinia:** 6 store — `auth`, `cart`, `favorites`, `catalog`, `ui`, `checkout` (`stores/`).
- **Express API:** `server-api/`, 25 GET uç noktası. json-server kullanılmaz.
  - Tarayıcı API'ye doğrudan değil, Nuxt üzerinden erişir: `nuxt.config.ts` içindeki `routeRules` ile `/api/**` ve `/media/**` istekleri 3001 portundaki Express'e aktarılır (proxy). Böylece tarayıcıda CORS sorunu yaşanmaz; SSR ve tarayıcı aynı adresleri kullanır.
  - Filtre + sıralama + sayfalama destekleyen uçlar: `/api/products` ve `/api/search`.
  - Hatalar tek biçimdedir: `{ error: { code, message, status } }` (`BAD_REQUEST`, `NOT_FOUND`, `INTERNAL_ERROR`).
  - CORS açıktır, yanıtlar tiplidir.
- **Firebase:** Auth + Firestore. 7 koleksiyon (misafir siparişleri dahil), güvenlik kuralları ve `*.client.ts` eklentisi.
- **Vitest:** `tests/` altında 7 dosyada 52 test: katalog (filtre paneli dahil), doğrulama (kart, T.C. kimlik, doğum tarihi), ödeme hesapları, biçimlendirme, hesap işlemleri (parola değiştirme, üyelik iptali), URL sorgusu ve veri dosyalarından aktarılan içerik (bağlantılar, ürünler, bilgi bankası araması).

## API uç noktaları

| Uç nokta | Açıklama |
|---|---|
| `GET /api/health` | Sağlık kontrolü |
| `GET /api/products` | Liste. Filtreler: `q, category, brand, gender, genders, group, kind, inStock, type, color, size, minPrice, maxPrice, onSale, isNew, bestSeller, tag, ids`. Sıralama: `sort` (`recommended, price-asc, price-desc, newest, bestseller, discount, rating, relevance`). Sayfalama: `page`, `limit`. Yanıttaki `facets`: cinsiyet, renk ailesi, ürün tipi, kategori, beden, stok ve fiyat aralığı. |
| `GET /api/products/:id` | Ürün detayı (id veya slug) |
| `GET /api/products/:id/variants` | Renk varyantları |
| `GET /api/products/:id/similar` | Benzer ürünler |
| `GET /api/search` | Arama. Parametreler `/products` ile aynıdır. |
| `GET /api/search/suggestions?q=` | Arama önerileri |
| `GET /api/categories` (`?parent=root`) | Kategoriler |
| `GET /api/categories/:slug` | Kategori detayı, alt kategoriler, konum yolu |
| `GET /api/brands` | Seriler |
| `GET /api/brands/:slug` | Seri detayı |
| `GET /api/collections` | Liste sayfaları (koleksiyonlar) |
| `GET /api/collections/:slug` | Liste sayfası detayı |
| `GET /api/campaigns` | Kampanyalar |
| `GET /api/campaigns/:slug` | Kampanya detayı |
| `GET /api/banners?placement=` | Banner'lar |
| `GET /api/shops` (`?city=&type=&q=`) | Mağazalar |
| `GET /api/shops/:slug` | Mağaza detayı |
| `GET /api/faq` | Sık sorulan sorular |
| `GET /api/shipping-options` | Kargo seçenekleri |
| `GET /api/content/sports/:slug` | Spor sayfası ve alt sayfaları: bölümler sırayla, ürün şeritleri çözülmüş |
| `GET /api/content/gift-guide` | Hediye rehberi: kapak, aileler, kartlar, SSS |
| `GET /api/content/gift-guide/:slug` | Hediye önerisi: ürün noktaları ve şerit ürünleri |
| `GET /media/products/:id/:view.svg` | Ürünün fotoğrafına yönlendirir (eski kayıtlar için); fotoğraf yoksa SVG yer tutucu |
| `GET /media/scenes/:key.svg` | Sahne fotoğrafına yönlendirir; fotoğraf yoksa SVG yer tutucu |

Örnek veri:
- 527 ürün,
- 12 kategori (Kadın, Erkek, Çocuk ve her biri için Ayakkabı, Giyim, Aksesuar),
- 10 seri (marka), 106 liste sayfası,
- 6 kampanya, 16 mağaza, 18 SSS.

## Hidrasyon

Hidrasyon hatası olmaması için:
- Tarayıcıda saklanan sepet, favoriler ve oturum bilgisi SSR sayfalarda hidrasyon bittikten sonra (`onNuxtReady`) yüklenir.
- Saate bağlı "şu an açık" bilgisi de bağlandıktan sonra hesaplanır.

## Sayfa yapısı

Sayfalar orijinal sitedeki gibi birkaç ortak iskelete ayrılır; aynı türdeki sayfalar aynı düzeni kullanır:

| Sayfa türü | İskelet | Örnek |
|---|---|---|
| Liste | `ProductListing` (breadcrumb, başlık, "Filtrele" + ürün sayısı, 3 sütunlu ızgara, "Daha Fazla Göster") | kategori, arama, marka, kampanya |
| Spor | orijinal sitedeki bölümler sırayla (`ContentSections`): kahraman, kart şeridi, video şeridi, sporcular, ürün şeritleri, medya kartları, model kartları, e-bülten | `/spor/[slug]` |
| Hediye rehberi | `GiftGuideView`: video kapak → polaroid giriş → "Ailemizle tanış" → 4 aile ve 12 kart → "Daha Fazlasını Keşfet" ve SSS; `GiftLookView`: ürün noktalı fotoğraf ve şerit | `/hediye-rehberi/**` |
| Ürün | `ProductGallery` + `ProductBuyBox` + `ProductDetails` + yorumlar | `/urun/[id]` |
| Bilgi tabanı | `HelpCenterView` (sayfa yolu, sol menü, açılır bölümler, beden tabloları, arama) | `/bilgi/[slug]`, SSS, iletişim, teslimat, iade, kampanya, beden tablosu, İşlem Rehberi |
| Kullanıcı sözleşmeleri | `AgreementsView` (sol menü, aktif sayfa siyah kutu) | `/sozlesmeler/[slug]`, KVKK, mesafeli satış, çerez, ön bilgilendirme, üyelik |
| Marka sayfaları | `AboutView` (yıl şeridi), `SustainabilityView` (sabit yeşil şerit), `VeganView` | hakkımızda, sürdürülebilirlik, vegan |
| Mağaza bulucu | `StoreFinder` (solda arama ve kartlar, sağda koyu harita) | `/magazalar` |
| Hesap | `account` layout'u (sol menü + içerik) | `/hesabim/**` |
| Sepet ve ödeme | `checkout` layout'u (yalnızca logolu sade başlık + adım göstergesi + site footer'ı) | `/sepet`, `/odeme/**`, `/siparis-onay/**` |

## Sayfaların ayrıntıları

- **Alışveriş:**
  - `/` ana sayfa
  - `/koleksiyon/[slug]` orijinal sitedeki 106 liste sayfası (Kışa Hazır, Kadın › Kaykay, Outlet …)
  - `/kategori/[slug]` liste: orijinal sitedeki gibi sayfa içinde açılan "Filtrele" paneli; geniş ekranda ürünlerin solunda, dar ekranda üstünde (Sıralama, Cinsiyet, Renk, Ürün Tipi, Kategori, Stok Durumu, Beden, iki uçlu fiyat çubuğu), "Daha Fazla Göster" ile sayfalama (`?sayfa=2`)
  - `/arama`
  - `/urun/[id]` detay: galeri, renk varyantları, beden, yorumlar, benzer ürünler
  - `/marka`, `/marka/[slug]` seriler
  - `/kampanya`, `/kampanya/[slug]`
  - `/magazalar`, `/magazalar/[slug]` mağaza bulucu
  - `/spor/[slug]`: Kaykay, BMX, Snow, Sörf ve alt sayfaları
  - `/hediye-rehberi`, `/hediye-rehberi/[slug]`
- **Satın alma:**
  - `/sepet`
  - `/odeme` (iç içe rota): `/odeme/adres` → `/odeme/kargo` → `/odeme/kart`
  - `/siparis-onay/[id]`
- **Kimlik:** `/giris`, `/kayit` (orijinaldeki "Hesap Oluştur" formu: İsim, Soyad, Gün/Ay/Yıl doğum tarihi, E-Posta, +90 telefon, göz düğmeli parola alanları, e-posta/SMS izinleri ve sözleşme onayı), `/sifremi-unuttum`
- **Hesap** (iç içe rota `/hesabim`, menü sırası orijinaldeki gibi):
  - `/hesabim` Kullanıcı Bilgisi
  - `/hesabim/adreslerim`: kayıtlı adresler; "Yeni ekle" sayfa içindeki formu açar (`?ekle=1`); düzenleme adres penceresinde
  - `/hesabim/siparislerim` (Güncel / Geçmiş), `/hesabim/siparislerim/[id]`
  - `/hesabim/iadeler`: yalnızca boş durum; projede iade talebi oluşturulmaz
  - `/hesabim/parola-degistir`: mevcut parola doğrulanır, sonra yenisi kaydedilir
  - `/hesabim/uyelik-iptali`: parola doğrulanır; profil, sepet, favoriler, adresler, yorumlar ve hesap silinir (siparişler güvenlik kuralı gereği kalır)
  - `/hesabim/favorilerim`
  - `/hesabim/masterpass`: yalnızca bilgi satırı; gerçek Masterpass bağlantısı yoktur
  - `/hesabim/yorumlarim`: orijinal menüde olmadığı için Siparişler sayfasındaki "Ürün yorumlarım" bağlantısından açılır
  - ayrıca `/favoriler`
- **Statik:**
  - Bilgi tabanı (sol menülü yardım alanı): `/bilgi/[slug]`, `/sss`, `/iletisim`, `/teslimat-ve-kargo`, `/iade-ve-degisim`, `/kampanya-kosullari`, `/beden-tablosu`, `/islem-rehberi`
  - Kullanıcı sözleşmeleri (sol menülü yasal alan): `/sozlesmeler/[slug]`, `/kvkk-aydinlatma`, `/mesafeli-satis-sozlesmesi`, `/cerez-politikasi`, `/on-bilgilendirme-formu`, `/uyelik-sozlesmesi`, `/gizlilik-politikasi`, `/kullanim-kosullari`
  - Marka sayfaları: `/hakkimizda`, `/surdurulebilirlik`, `/vegan`
  - `/siparis-takibi`, `/ulke-secimi`
- **Sistem:**
  - `error.vue`: 404 ve genel hata
  - `[...slug].vue`: eşleşmeyen adres → 404
- **Modal ve çekmeceler:**
  - mini sepet, ana menü (mobil menü)
  - adres modalı, giriş modalı, beden tablosu
  - hızlı görünüm (beden listesi; ürün kartındaki "+" ve ürün sayfasındaki "Beden Seç" açar), sepetten çıkarma onayı, arama paneli (orijinaldeki gibi: "Trend Olanlar" etiketleri, üç model kartı, yardım bağlantıları; yazınca öneriler)
  - bildirim (toast), çerez onayı

## Lighthouse sonuçları

Ölçüm 24 Aralık 2026'da, üretim derlemesinde (`npm run build`), kendi bilgisayarımızda ve Chrome ile yapıldı. Puanlar bilgisayara ve ölçüme göre birkaç puan değişebilir.

| Sayfa | Telefon (önce) | Telefon | Masaüstü | Erişilebilirlik | En iyi uygulamalar | SEO |
|---|---|---|---|---|---|---|
| Ana sayfa | 73 | 97 | 100 | 97 | 100 | 100 |
| Çok Satanlar (liste) | 91 | 94 | 100 | 99 | 100 | 100 |
| Ürün sayfası | 91 | 96 | 100 | 100 | 100 | 100 |
| SSS | 93 | 100 | 100 | 100 | 100 | 100 |
| Kaykay | 80 | 93 | 100 | 100 | 100 | 100 |

Neler yapıldı:
- Slayt videosu ve gizli slaytların görselleri sayfa yüklendikten sonra iner; videonun ilk karesi kapak görseli olarak gösterilir.
- İlk ekrandaki görseller öncelikli (`fetchpriority="high"`), ekran dışındakiler `loading="lazy"` ile yüklenir.
- Hanken Grotesk ve Barlow Semi Condensed yazı tipleri Google Fonts yerine projeden sunulur (`@fontsource`).
- JS, CSS ve HTML sıkıştırılır (`compressPublicAssets`, `server/plugins/compress-html.ts`); görseller tarayıcıda bir hafta saklanır.
- Firebase kodu ve diğer sayfaların kodu yalnızca gerektiğinde indirilir.

Yeniden ölçmek için: `npm run build`, `npm run api` ve `node .output/server/index.mjs` çalıştırılır; Chrome'da F12 → Lighthouse açılır. `npm run dev` ile ölçülen puan düşük çıkar, çünkü geliştirme modunda dosyalar küçültülmez.

## Karanlık tema

- Site her zaman açık temayla başlar (orijinali gibi). Seçim tarayıcıda hatırlanır (`vk-theme`).
- Bütün renkler `assets/css/main.css` içindeki değişkenlerden gelir; `:root[data-theme='dark']` bu değişkenlerin koyu değerlerini verir.
- Kayıtlı tema ilk boyamadan önce uygulanır (`nuxt.config.ts` içindeki küçük betik), bu yüzden sayfa açılırken beyaz parlama olmaz.
- Hakkımızda ve Sürdürülebilirlik sayfalarının içeriği kendi renkli zemini olduğu için açık kalır (`.theme-light`).

## Bilinen eksikler (ayrıntılı)

- Misafir (üye olmadan) siparişleri `guestOrders` koleksiyonuna yalnızca yazılır; güvenlik kuralı gereği geri okunamaz. Bu yüzden misafir siparişi "Siparişlerim" ve sipariş takibinde görünmez, onay sayfası siparişin tarayıcıda saklanan özetini gösterir.
- Ödeme bir demodur. Gerçek ödeme alınmaz, kart bilgisi saklanmaz; siparişe yalnızca kartın son 4 hanesi yazılır.
- İletişim formu ve e-bülten hiçbir yere gönderilmez; yalnızca doğrulama ve bildirim gösterir.
- Mağaza haritası şematik bir SVG çizimidir. Gerçek harita servisi kullanılmaz.
- Siparişlerin durumu değişmez ("Sipariş alındı" olarak kalır). İade talebi akışı yoktur.
- Arama önerileri ürün adı, kategori ve seri adında arar; tire ile boşluğu aynı sayar ("knu-skool" = "knu skool"), yazım hatalarını düzeltmez.
- Orijinal sitede her ürünün 4–6 fotoğrafı var; veri dosyalarında ürün başına 1–2 fotoğraf bulunduğu için ürün sayfası galerisi bu fotoğrafları gösterir (tek fotoğraf tüm galeri genişliğini kaplar). Eksik fotoğrafları toplu indirmek hedef siteden otomatik veri çekmek (scraping) olacağı için yapılmadı.
- `npm run generate` yalnızca SSG sayfalarını (39 statik sayfa: bilgi tabanı ve sözleşmeler dahil) ve `200.html` / `404.html` yedeklerini HTML olarak üretir.
  - SSR sayfaları statik çıktıda tarayıcıda oluşturulur ve Express API'ye ihtiyaç duyar. Tam SSR için `npm run build` + `node .output/server/index.mjs` kullanılır.
- Demo modunda veriler yalnızca o tarayıcıda saklanır; tarayıcı verisi silinince kaybolur.
- Geliştirme modunda (`npm run dev`) 404 ve hata sayfalarında Nuxt'un geliştirici hata penceresi sağ altta görünür. Üretim derlemesinde görünmez.
- Proje klasörünün yolunda Türkçe karakter (ör. `vans_webödevi`) varsa `nuxt build` sırasında zararsız bir "could not be resolved" uyarısı çıkar. Derleme başarıyla tamamlanır.
- Hediye rehberindeki kart ve kapak videoları Vans CDN adresinden yüklenir. Bağlantı yoksa ya da CDN yavaşsa kapakta yerel yılbaşı videosu oynar, kartlarda o kişinin yerel kombin fotoğrafı görünür.
- Orijinal sitedeki gibi sporcuların ayrı sayfası yoktur; sporcu kartları Instagram hesabını yeni sekmede açar. "Skate Klasikleri" kaykay ürünlerinin listesine gider.

## Git geçmişi hakkında not

- Kodun büyük bölümü yapay zeka asistanıyla (Claude) üretildi; bu durum `AI-LOG.md` dosyasında ayrıntılı olarak yazılıdır.
- Kodun büyük kısmı yapay zeka ajanıyla uzun oturumlarda üretildiği için commit'ler sonradan konularına göre (tipler → API → veri → bileşenler → sayfalar → belgeler) ayrıldı. Commit tarihleri geriye alınmadı.
- Her commit'te `Co-authored-by: Claude` satırı vardır; yapay zeka katkısı gizlenmez.
