# Sözlü savunma notları

Savunmada hoca herhangi bir bileşeni, store'u, rotayı veya API ucunu açıklamanı ve canlı olarak küçük bir değişiklik yapmanı isteyebilir. Bu dosya, projenin nasıl çalıştığını hızlıca hatırlaman için hazırlandı. Savunmadan önce siteyi açıp aşağıdaki akışları bir kez kendin dene.

## 1. Projeyi 1 dakikada anlat

> "vans.com.tr'nin ön yüzünü Nuxt 3, Vue 3 ve TypeScript ile klonladım. Katalog verisi (ürün, kategori, kampanya…) kendi yazdığım Express API'sinden JSON olarak geliyor. Kullanıcıya özel veri (giriş, sepet, favori, adres, sipariş, yorum) Firebase Auth ve Firestore'da duruyor. Bileşenler Atomic Design ile atom → molekül → organizma olarak ayrıldı. Sayfaların render modu `routeRules` ile seçildi: ürün ve kategori SSR, yasal metinler SSG, sepet ve hesap CSR. Hoca izin verdiği için görseller, videolar, metinler ve logo, gerçek siteye göre hazırladığım veri dosyalarından bir betikle aktarıldı. Kodun büyük kısmını yapay zekayla ürettim, test ettim ve AI-LOG'da belgeledim."

## 2. Mimari

```
Tarayıcı ──► Nuxt (localhost:3000)
              │  SSR/SSG/CSR sayfalar, Pinia store'ları
              │  /api/** ve /media/** ──proxy──► Express API (localhost:3001) ──► server-api/data/*.json
              │
              └─ (yalnızca tarayıcıda) firebase.client.ts ──► Firebase Auth + Firestore
                                                         (anahtar yoksa: demo modu, localStorage)
```

- **Proxy:** `nuxt.config.ts` → `routeRules` içinde `'/api/**': { proxy: ... }`. Tarayıcı her şeyi 3000 portundan ister; CORS gerekmez.
- **Görseller ve içerik:** Ürünler, görseller, videolar, metinler ve logo veri dosyalarından (`../src/data`, `../public`) aktarılır. `scripts/veri-aktar.mjs` bu veri dosyalarını okuyup API'nin JSON dosyalarını (`server-api/data/`) ve bilgi sayfalarının içeriğini (`content/`) üretir; veri dosyalarındaki sayfa adlarını (`#/kadin`, `#/bilgi/sss`) Nuxt rotalarına (`/koleksiyon/kadin`, `/bilgi/sss`) çevirir. JSON dosyaları elle düzenlenmez; betik yeniden çalıştırılır.
- **Videolar:** `AppVideo` atomu sessiz ve döngüde oynatır, ekrana gelmeden indirmez, "hareketi azalt" tercihinde otomatik başlamaz; `state` / `progress` / `ended` olaylarıyla video şeridindeki ilerleme çubuğunu ve duraklat düğmesini besler.
- **Spor sayfaları:** `/api/content/sports/:slug` bölümleri sırayla döndürür; `ContentSections` organizması her bölüm türünü kendi bileşeniyle çizer (`ContentHero`, `LinkCards`, `VideoBanner`, `AthleteCarousel`, `ProductShelf`, `MediaTrio`, `ProductShowcase`, `ModelCards`, `NewsletterSignup`). Ürün şeritlerindeki ürün kimlikleri API'de ürün kayıtlarına çevrilir.

## 3. Bir isteğin yolculuğu (en çok sorulan)

**Kategori sayfası, örnek: `/kategori/kadin?renk=siyah&sirala=price-asc&sayfa=2`**

1. `pages/kategori/[slug].vue` kategori bilgisini `useAsyncData` ile çeker. Kategori yoksa `throwIfNotFound` 404 sayfası gösterir.
2. Sayfa `<ProductListing>` organizmasını çağırır (`components/organisms/ProductListing.vue`).
3. `ProductListing`, adres çubuğundaki sorguyu `queryToProductQuery` ile (`utils/productQuery.ts`) `ProductQuery` nesnesine çevirir. Türkçe anahtarlar (`renk`, `sirala`, `sayfa`) burada eşlenir.
4. `useProducts` (composable) → `useApi` → `$fetch('/api/products?...')`.
5. Express: `server-api/routes/products.ts` → `parseProductQuery` (hatalı parametrede 400 döner) → `listProducts` (`server-api/lib/catalog.ts`). Sırasıyla:
   - `filterProducts` ile filtreler,
   - `sortProducts` ile sıralar,
   - `paginate` ile sayfalar,
   - `buildFacets` ile filtre sayılarını hesaplar.
6. Yanıt `{ data, meta, facets }` biçimindedir (`types/api.ts › ProductListResponse`). `ProductGrid` → `ProductCard` ürünleri çizer.
7. Filtre değişince `router.push` ile URL güncellenir. `useAsyncData`'nın `watch` seçeneği yeni veriyi çeker. Geri/ileri tuşları da bu sayede çalışır.

**Sepete ekleme**
- `ProductBuyBox` → `useCart().addToCart()` → `cart` store'unda `add()` çağrılır. Aynı ürün ve beden varsa adet artar.
- `plugins/session.client.ts` sepeti izler: değişikliği `localStorage`'a yazar; giriş yapılmışsa 600 ms gecikmeyle Firestore'daki `carts/{uid}` belgesine yazar.

**Ödeme**
- `pages/odeme.vue` bir üst sayfadır (iç içe rota). Middleware'leri:
  - `auth`: giriş yoksa `/giris?redirect=…` sayfasına gönderir.
  - `cart-not-empty`: sepet boşsa `/sepet` sayfasına döner.
  - `checkout-step`: adres girilmeden kargo veya kart adımına geçirmez.
- Adımlar:
  - `adres.vue`: kayıtlı adres seçilir ya da `AddressForm` doldurulur.
  - `kargo.vue`: kargo seçenekleri API'den gelir.
  - `kart.vue`: `PaymentForm` (Luhn kontrolü) doldurulur, ardından `useServices().data.createOrder()` çağrılır.
- Sipariş oluşunca `siparis-onay/[id].vue` sayfasına geçilir.

**Giriş**
- `plugins/firebase.client.ts`, `.env`'de Firebase anahtarları varsa Firebase servislerini, yoksa demo servislerini `$services` olarak sağlar. İki servis de aynı sözleşmeyi (`services/contracts.ts`) uygular.
- `useAuth().login()` → servis → `onChange` dinleyicisi → `auth` store güncellenir. Ardından profil, hesap sepeti ve favoriler yüklenip birleştirilir.

## 4. Render modları (neden?)

| Mod | Örnek | Neden | Nasıl doğrularım? |
|---|---|---|---|
| SSR | `/`, `/kategori/kadin`, `/urun/...` | SEO + hızlı ilk açılış; içerik API'den gelir | Sayfada sağ tık → "Sayfa kaynağını görüntüle": ürün adları HTML'de görünür |
| SSG | `/hakkimizda`, `/sss` | İçerik değişmez; build sırasında HTML üretilir | `npm run build` çıktısındaki "Prerendered … routes" satırı (19 SSG sayfası + yükleri) |
| CSR | `/sepet`, `/hesabim`, `/odeme/...` | Kullanıcıya özel, giriş gerektirir, SEO gerekmez | Sayfa kaynağında içerik yoktur, yalnızca boş `<div id="__nuxt">` vardır |

**Hidrasyon:** Sunucu, sepetini ve giriş durumunu bilemez. Bu yüzden tarayıcı verileri (sepet, favori, oturum) SSR sayfalarında hidrasyon bittikten sonra (`onNuxtReady`) yüklenir. Böylece "Hydration mismatch" uyarısı çıkmaz.

## 5. Klasörler ve kurallar

- **Atomlar** (18): `AppButton`, `AppInput`, `AppIcon`… Başka bileşen kullanmaz, store'a erişmez.
- **Moleküller** (29): `ProductCard`, `SearchBar`, `BaseDrawer`, `FormField`… Yalnızca prop/emit ile çalışır.
- **Organizmalar** (35): `SiteHeader`, `ProductListing`, `MiniCart`, `PaymentForm`… Store ve composable kullanabilir.
- **Şablonlar** (`layouts/`): `default`, `account`, `auth`, `checkout`. Veri içermez.
- **Store'lar:**
  - `auth`: kullanıcı ve profil
  - `cart`: satırlar ve tutarlar
  - `favorites`: ürün kimlikleri
  - `catalog`: kategoriler, kargo seçenekleri, son bakılanlar
  - `ui`: çekmece, modal, toast
  - `checkout`: ödeme adımlarının verisi
- **Composable'lar:**
  - `useApi`, `useProducts`, `useProduct`: veri çekme
  - `useAuth`, `useCart`, `useFavorites`, `useToast`: kullanıcı işlemleri
  - `useFormValidation`: form doğrulama
  - `usePageSeo`: başlık ve OG etiketleri
  - `useDebounce`: arama önerileri için gecikme
  - `useBreakpoint`: ekran genişliği
  - `useServices`: Firebase veya demo servisleri
- **Form doğrulama:** `useFormValidation(form, { alan: [rules.required(), rules.email()] })`. Kurallar `utils/validation.ts` içinde ve Vitest ile test edilir.

## 6. Firestore güvenlik kuralları (`firestore.rules`)

- `users`, `carts`, `favorites` belgelerinin kimliği kullanıcının uid'sidir; yalnızca sahibi okur ve yazar.
- `addresses`, `orders`, `reviews` belgelerinde `uid` alanı vardır; kural `request.auth.uid == resource.data.uid` koşulunu kontrol eder.
- Siparişler oluşturulduktan sonra değiştirilemez ve silinemez (`allow update, delete: if false`).
- Yorumları herkes okuyabilir. Puan 1–5 arasında tam sayı olmalı, yorum en fazla 1000 karakter olabilir.

## 7. Muhtemel sorular

1. **Neden Express ile Firebase'i birlikte kullandın?** Katalog herkese açık ve okuma ağırlıklı, bu yüzden yerel JSON + Express yeterli. Kullanıcı verisi ise kimlik doğrulama ve güvenlik kuralı gerektirir; bu iş Firebase'in.
2. **`useAsyncData` ile `$fetch` farkı?** `useAsyncData` SSR'da sunucuda çalışır, sonucu sayfaya gömer (payload) ve tarayıcıda tekrar istek atmaz. `$fetch` ise yalnızca isteği yapar.
3. **Middleware nedir?** Rota değişmeden önce çalışan fonksiyondur. Örneğin `middleware/auth.ts`, giriş yoksa `/giris` sayfasına yönlendirir.
4. **Pinia store ile composable farkı?** Store, uygulama genelinde paylaşılan durumdur (tek örnek). Composable ise yeniden kullanılabilir mantıktır; her çağrıldığı yerde kendi durumunu oluşturabilir.
5. **Filtreler neden URL'de?** Sayfa paylaşılabilir ve yenilenebilir olur. SSR doğru listeyi üretir ve geri tuşu çalışır.
6. **404 nasıl çalışıyor?**
   - Eşleşmeyen adresleri `pages/[...slug].vue` yakalar; olmayan ürün veya kategoride API 404 döner.
   - İkisi de `createError` fırlatır ve hata `error.vue` sayfasında gösterilir.
7. **TypeScript'te `any` yok mu?** Yok. API yanıtları `ApiResponse<T>`, ürün listesi `ProductListResponse` tipindedir. Bilinmeyen değerler `unknown` olarak alınıp daraltılır.
8. **Demo modu nedir?** Firebase anahtarı girilmediğinde aynı servis arayüzünü `localStorage` ile uygulayan katmandır (`services/local`). Site anahtarsız da çalışır.
9. **API hata biçimi?** `{ error: { code, message, status } }`. Kodlar: `BAD_REQUEST` (400), `NOT_FOUND` (404), `INTERNAL_ERROR` (500).
10. **Yapay zekayı nasıl kullandın?** AI-LOG'da yazdığı gibi. Kodu yapay zekaya ürettirdim, çalıştırıp tarayıcıda test ettim ve bulunan hataları düzelttirdim. Örnekler:
    - `useAsyncData` anahtar çakışması: seri ve kampanya sayfalarında ürün listesi boş görünüyordu.
    - Hidrasyon uyuşmazlığı: oturum ve favoriler, hidrasyon bitmeden yükleniyordu.
    - Tarayıcı çekmecesinin farklı porttaki API'yi engellemesi: proxy ile çözüldü.

## Karanlık tema nasıl çalışıyor?

1. Başlıktaki ay simgesi (`SiteHeader.vue`) `ui.toggleTheme()` fonksiyonunu çağırır (`stores/ui.ts`).
2. Fonksiyon `<html>` etiketine `data-theme="dark"` ekler ve seçimi `localStorage`'a yazar.
3. `assets/css/main.css` içinde koyu renk değişkenleri devreye girer; bileşenler `var(--c-bg)`, `var(--c-text)` kullandığı için ayrıca değişmez.

## 8. Canlı değişiklik alıştırmaları

Her birini savunmadan önce bir kez dene; dosyayı kaydedince site kendini yeniler.

| İstek | Nereyi değiştir |
|---|---|
| Ücretsiz kargo sınırını 2.000 TL yap | `utils/checkout.ts` → `FREE_SHIPPING_LIMIT = 2000`. Mini sepetteki ilerleme çubuğu ve sepet tutarı kendiliğinden değişir. |
| Karanlık temanın zemin rengini değiştir | `assets/css/main.css` → `:root[data-theme='dark']` içindeki `--c-bg` |
| Duyuru şeridine yeni mesaj ekle | `utils/navigation.ts` → `ANNOUNCEMENTS` dizisi |
| Listede sayfa başına 12 ürün göster | `components/organisms/ProductListing.vue` → `limit: 24` değerini `12` yap |
| Yeni bir sıralama seçeneği ekle (ör. A–Z) | 4 adım:<br>1. `types/api.ts` → `SortOption` tipine `'name-asc'` ekle.<br>2. `server-api/lib/catalog.ts` → `SORTS` dizisine ve `sortProducts` içine `case 'name-asc'` ekle.<br>3. `utils/productQuery.ts` → `SORTS` ve `SORT_OPTIONS` dizilerine ekle.<br>4. API'yi yeniden başlat. |
| Birincil düğme rengini değiştir | `assets/css/main.css` → `--c-btn` değişkeni; koyu tema için `:root[data-theme='dark']` içindeki `--c-btn` (ya da `components/atoms/AppButton.vue` içindeki `.btn--primary`) |
| Yeni bir statik sayfa ekle | 3 adım:<br>1. `content/static-pages.ts` dosyasına içerik ekle.<br>2. `pages/` altına `hakkimizda.vue` dosyasının kopyasını yeni adla oluştur.<br>3. `nuxt.config.ts` → `STATIC_ROUTES` listesine yolunu ekle. |
| Yeni bir API ucu ekle | 2 adım:<br>1. `server-api/routes/content.ts` içine `contentRouter.get('/ornek', …)` ekle.<br>2. Dönüş tipini `types/` altında tanımla. |
| Ürün kartındaki etiketi (Yeni, Çok Satan) gizle | `components/molecules/ProductCard.vue` → `<AppBadge v-if="product.badge" …>` satırındaki koşulu değiştir |

## 9. Komutlar

```bash
npm run start       # API + site (geliştirme)
npm run test        # Vitest (birim testleri)
npm run typecheck   # TypeScript kontrolü
npm run build       # üretim derlemesi (SSG sayfaları da üretilir)
npm run generate    # statik çıktı
```
