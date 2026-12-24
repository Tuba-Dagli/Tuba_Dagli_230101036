# AGENTS.md — Yapay zeka ajanları için çalışma kuralları

Bu repoda çalışan yapay zeka ajanları (Claude, Copilot, Cursor vb.) aşağıdaki kurallara uyar.

## Proje

- Nuxt 3 + Vue 3 + TypeScript (strict) e-ticaret klonu.
- Katalog verisi Express API'den (`server-api/`) gelir. Kullanıcı verisi Firebase'dedir (Auth + Firestore); Firebase yapılandırılmamışsa demo modu devreye girer.
- Çalıştırma: `npm install`, ardından `npm run start`.
- Test: `npm run test`. Tip kontrolü: `npm run typecheck`.

## Etik ve güvenlik

- Görseller, videolar, metinler ve logo, orijinal siteye göre hazırlanmış veri dosyalarından (`../src/data`, `../public`) aktarılır; hoca hedef sitenin görsellerinin kullanılmasına izin verdi.
  - Aktarma `scripts/veri-aktar.mjs` ile yapılır (`VERI-AKTAR.bat`). Üretilen JSON dosyaları (`server-api/data/*.json`, `content/*.json`) elle düzenlenmez; değişiklik `src/data/` veri dosyalarında yapılıp betik yeniden çalıştırılır.
  - Fiyat, stok, puan ve yorum sayıları örnek veridir.
- Hedef sitenin API'lerine otomatik istek atma; scraping yapma.
- Gizli anahtar, Firebase yapılandırması veya kişisel veri isteme, yazma ya da commit'leme.
  - Değerler yalnızca `.env` / `runtimeConfig` üzerinden okunur.
  - `.env` repoya girmez; yeni bir değişken eklenirse `.env.example` dosyasına boş olarak eklenir.
- Formlar (iletişim, e-bülten, ödeme) demo amaçlıdır. Hiçbir harici servise veri göndermez.

## Teknoloji yığını

| Katman | Kullanılan |
|---|---|
| Ön yüz | Nuxt 3.21, Vue 3.5 (`<script setup lang="ts">`), TypeScript 5 (strict) |
| Durum | Pinia 3 (`@pinia/nuxt`): `auth`, `cart`, `favorites`, `catalog`, `ui`, `checkout` |
| Katalog API | Express 4 + yerel JSON (`server-api/`), port 3001 |
| Kullanıcı verisi | Firebase Auth + Firestore (`services/firebase`); anahtar yoksa demo modu (`services/local`) |
| Test | Vitest (`tests/`) |

## Atomic Design kuralları

- **Atom** (`components/atoms/`): Başka bileşen içe aktarmaz. Store'a, API'ye veya servislere erişmez.
- **Molekül** (`components/molecules/`): Atomları (gerekirse başka molekülleri) birleştirir. Yalnızca prop/emit ile çalışır; store'a erişmez.
- **Organizma** (`components/organisms/`): Bağımsız bir arayüz bölümüdür. Store ve composable kullanabilir.
- **Şablon** (`layouts/`): Yalnızca yerleşim ve `<slot />` sağlar; veri içermez. Veri gereken parça (ör. ödeme adımları) organizmaya taşınır.
- **Sayfa** (`pages/`): Veriyi `useAsyncData` ile çeker ve organizmaları bir araya getirir. Herkese açık sayfalarda `usePageSeo` çağrılır.
- Bağımlılık yönü yalnızca yukarı doğrudur: atom → molekül → organizma → şablon / sayfa. Ters yönde içe aktarma yapılmaz.

## İsimlendirme

- **Bileşenler:** PascalCase. Atomların adı `App` ile başlar (`AppButton`, `AppInput`). Molekül ve organizmalar işlevini anlatan adlar alır (`ProductCard`, `ProductListing`).
- **Composable'lar:** `useXxx` (`useCart`, `useFormValidation`).
- **Store'lar:** `useXxxStore` (`useCartStore`); dosya adı küçük harf (`stores/cart.ts`).
- **Tipler:** PascalCase interface/type (`Product`, `CartItem`), `types/` altında konu başına bir dosya; `~/types` üzerinden içe aktarılır.
- **Sabitler:** BÜYÜK_HARF (`FREE_SHIPPING_LIMIT`).
- **Rotalar ve URL sorgu anahtarları:** Türkçe ve küçük harf (`/kategori/[slug]`, `?sirala=price-asc&sayfa=2`).
- **API alanları:** İngilizce camelCase (`oldPrice`, `categorySlugs`).
- **Commit mesajları:** Conventional Commits, açıklama Türkçe (`feat(api): …`, `fix(pages): …`, `docs: …`).

## TypeScript kuralları

- `strict: true`. Açık `any` yasaktır; bilinmeyen veri `unknown` olarak alınıp daraltılır.
- API yanıtları `types/api.ts` içindeki `ApiResponse<T>`, `ProductListResponse` gibi tiplerle karşılanır.
- Bileşen prop'ları `defineProps<…>()`, olaylar `defineEmits<…>()` ile tiplenir. Çift yönlü bağ için `defineModel` kullanılır.

## Yapılmaması gerekenler

- Options API, `this`, mixin kullanma.
- `any`, `@ts-ignore` ya da tip kontrolünü kapatan yorumlar ekleme.
- Molekül veya atom içinde store'a, `useServices()`'a ya da `$fetch`'e erişme.
- Layout dosyalarına veri çekme veya store okuma ekleme.
- Tarayıcıya özgü API'leri (`window`, `localStorage`, Firebase) SSR sırasında çalışacak yerde kullanma; `onMounted` ya da `*.client.ts` eklentisi kullan.
- Şablon içinde otomatik içe aktarılan yardımcı fonksiyonları (`formatPrice` vb.) doğrudan çağırma; `computed` ile hazırla.
- Hedef siteye otomatik istek atma (scraping); veri dosyalarından aktarılan JSON dosyalarını elle düzenleme.
- `.env` dosyasını, API anahtarlarını veya kişisel verileri commit'leme ya da ajana verme.
- json-server gibi hazır sahte API araçları ekleme; katalog API'si `server-api/` içindeki Express kodudur.
- Çalıştırıp test etmeden commit atma; tek seferde devasa commit atma.

## Kod kuralları

- Veri çeken her sayfada yükleniyor (iskelet/spinner), hata (`ErrorState`) ve boş (`EmptyState`) durumları bulunur.
- Render modu değişikliği `nuxt.config.ts` içindeki `routeRules` ile yapılır ve README'deki tablo güncellenir.
- Hidrasyon: tarayıcıda saklanan veriler (sepet, favoriler, oturum) SSR sayfalarda hidrasyon bittikten sonra (`onNuxtReady`) yüklenir.
- Arayüz metinleri Türkçedir. Fiyatlar `formatPrice` ile "1.234,56 TL" biçiminde gösterilir.

## Değişiklik yaparken

- API'ye yeni uç ekliyorsan `types/api.ts` tipini, `docs/DETAYLAR.md` içindeki uç listesini ve gerekiyorsa `tests/` testlerini güncelle.
- Her anlamlı değişiklikten sonra `npm run test` ve `npm run typecheck` çalıştır.
- Yapay zeka ile yapılan her önemli adımı `AI-LOG.md` dosyasına ekle.
