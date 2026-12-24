# VANS Klon

vans.com.tr sitesinin ön yüzünün Nuxt 3 ile yeniden yapılmış hâli. Web Programlama dersi dönem projesidir; yalnızca eğitim amaçlıdır, yayımlanmaz ve ticari kullanılmaz.

**İçindekiler**

1. [Nasıl çalıştırılır?](#1-nasıl-çalıştırılır)
2. [Hedef site ve seçim gerekçesi](#2-hedef-site-ve-seçim-gerekçesi)
3. [Kullanılan teknolojiler](#3-kullanılan-teknolojiler)
4. [Klasör yapısı](#4-klasör-yapısı)
5. [Sayfalar ve render modları](#5-sayfalar-ve-render-modları)
6. [Gereksinimler](#6-gereksinimler)
7. [Ek puan maddeleri](#7-ek-puan-maddeleri)
8. [Bilinen eksikler](#8-bilinen-eksikler)
9. [Diğer belgeler](#9-diğer-belgeler)

## 1. Nasıl çalıştırılır?

Bilgisayarda **Node.js 20.19+ veya 22.12+** kurulu olmalıdır.

```bash
npm install
npm run start
```

Sonra tarayıcıda **http://localhost:3000** açılır. `npm run start` hem API'yi (3001) hem siteyi (3000) başlatır.

Windows'ta terminal yerine `1-KURULUM-VE-KONTROL.bat` (ilk kurulum) ve `2-BASLAT.bat` (sonraki açılışlar) dosyalarına çift tıklanabilir.

**Giriş yapmak için demo hesabı:** `demo@vansklon.dev` / `Demo12345`

Firebase ayarı olmadan da site çalışır (demo modu, veriler tarayıcıda saklanır). Firebase kullanmak için `.env.example` dosyası `.env` adıyla kopyalanır ve [FIREBASE-KURULUM.md](FIREBASE-KURULUM.md) izlenir.

| Komut | Ne yapar |
|---|---|
| `npm run start` | API ve siteyi birlikte başlatır |
| `npm run test` | Birim testleri |
| `npm run typecheck` | TypeScript kontrolü |
| `npm run build` | Üretim derlemesi |
| `npm run generate` | Statik HTML çıktısı |

## 2. Hedef site ve seçim gerekçesi

**Hedef site:** [vans.com.tr](https://www.vans.com.tr) (ayakkabı, giyim ve aksesuar)

- Ürün kataloğu zengin: renk, beden, indirim, filtre ve sıralama var.
- Sayfa çeşidi çok: kampanyalar, spor sayfaları, mağaza bulucu, hediye rehberi, yardım sayfaları.
- Mini sepet, filtre paneli, hızlı bakış gibi çok sayıda pencere içeriyor.
- SSR, SSG ve CSR için uygun sayfaların hepsi bulunuyor.

Hedef sitenin görselleri öğretim üyesinin izniyle kullanıldı. Hedef sitenin API'lerine istek atılmaz. Fiyat, stok ve yorumlar örnek veridir.

## 3. Kullanılan teknolojiler

| Teknoloji | Ne için |
|---|---|
| Nuxt 3, Vue 3, TypeScript (strict) | Site |
| Pinia | Sepet, oturum, favoriler, katalog, ödeme, arayüz durumu |
| Express + JSON (`server-api/`) | Ürün, kategori, kampanya gibi herkese açık veri |
| Firebase Auth + Firestore | Kullanıcı, sepet, favori, adres, sipariş, yorum |
| Vitest | Birim testleri |

## 4. Klasör yapısı

```
components/
  atoms/          en küçük parçalar (düğme, ikon, giriş alanı)
  molecules/      atomların birleşimi (ürün kartı, arama kutusu)
  organisms/      büyük bölümler (başlık, ürün listesi, ödeme formu)
layouts/          sayfa iskeletleri: default, account, auth, checkout
pages/            sayfalar (her dosya bir adres)
stores/           Pinia store'ları
composables/      ortak mantık (useAuth, useCart, useProducts ...)
middleware/       sayfa korumaları (giriş şart, sepet boş olamaz ...)
services/         Firebase ve demo veri katmanı
types/            TypeScript tipleri
utils/            biçimlendirme, doğrulama, ödeme hesapları
content/          statik sayfaların metinleri
plugins/          Firebase ve oturum başlatma
server/           HTML sıkıştırma eklentisi
server-api/       Express API ve örnek JSON veriler
scripts/          veri aktarma ve Firebase betikleri
tests/            Vitest testleri
nuxt.config.ts    render modları (routeRules) ve ayarlar
```

Bağımlılık tek yönlüdür: atom → molekül → organizma → sayfa. Atomlar ve moleküller store kullanmaz.

## 5. Sayfalar ve render modları

Toplam 58 sayfa dosyası vardır. Render modları `nuxt.config.ts` içindeki `routeRules` ile tanımlıdır.

### SSR: sunucuda oluşturulur

Neden: Arama motorları için önemli, içerik API'den geliyor.

| Sayfa | Adres |
|---|---|
| Ana sayfa | `/` |
| Kategori | `/kategori/[slug]` |
| Koleksiyon (106 liste) | `/koleksiyon/[slug]` |
| Ürün detayı | `/urun/[id]` |
| Arama sonuçları | `/arama` |
| Seriler (marka) | `/marka`, `/marka/[slug]` |
| Kampanyalar | `/kampanya`, `/kampanya/[slug]` |
| Mağazalar | `/magazalar`, `/magazalar/[slug]` |
| Spor sayfaları | `/spor/[slug]` |
| Hediye rehberi | `/hediye-rehberi`, `/hediye-rehberi/[slug]` |

### SSG: derleme sırasında HTML üretilir

Neden: İçerik çok seyrek değişiyor.

| Sayfa | Adres |
|---|---|
| Hakkımızda | `/hakkimizda` |
| Sürdürülebilirlik, Vegan | `/surdurulebilirlik`, `/vegan` |
| SSS, İletişim | `/sss`, `/iletisim` |
| Bilgi tabanı | `/bilgi/[slug]` |
| Teslimat, İade ve değişim | `/teslimat-ve-kargo`, `/iade-ve-degisim` |
| Kampanya koşulları, İşlem rehberi | `/kampanya-kosullari`, `/islem-rehberi` |
| Beden tablosu | `/beden-tablosu` |
| Gizlilik, Kullanım koşulları | `/gizlilik-politikasi`, `/kullanim-kosullari` |
| Sözleşmeler | `/sozlesmeler/[slug]` |
| KVKK, Çerez politikası | `/kvkk-aydinlatma`, `/cerez-politikasi` |
| Mesafeli satış, Üyelik sözleşmesi | `/mesafeli-satis-sozlesmesi`, `/uyelik-sozlesmesi` |
| Ön bilgilendirme formu | `/on-bilgilendirme-formu` |
| Sipariş takibi, Ülke seçimi | `/siparis-takibi`, `/ulke-secimi` |

### CSR: yalnızca tarayıcıda oluşturulur

Neden: Kullanıcıya özel veri gösteriyor, arama motoru gerekmiyor.

| Sayfa | Adres |
|---|---|
| Giriş, Kayıt, Şifre sıfırlama | `/giris`, `/kayit`, `/sifremi-unuttum` |
| Sepet, Favoriler | `/sepet`, `/favoriler` |
| Ödeme adımları | `/odeme/adres` → `/odeme/kargo` → `/odeme/kart` |
| Sipariş onayı | `/siparis-onay/[id]` |
| Hesabım | `/hesabim` |
| Siparişlerim, sipariş detayı | `/hesabim/siparislerim`, `/hesabim/siparislerim/[id]` |
| Adreslerim, Favorilerim, Yorumlarım | `/hesabim/adreslerim`, `/hesabim/favorilerim`, `/hesabim/yorumlarim` |
| İadeler, Masterpass | `/hesabim/iadeler`, `/hesabim/masterpass` |
| Parola değiştir, Üyelik iptali | `/hesabim/parola-degistir`, `/hesabim/uyelik-iptali` |

**Hata sayfaları:** 404 ve genel hata (`error.vue`).

**Pencereler:** mini sepet, menü, filtre paneli, arama paneli, adres penceresi, giriş penceresi, hızlı bakış, beden tablosu, bildirim, çerez onayı.

## 6. Gereksinimler

| Gereksinim | En az | Projede |
|---|---|---|
| Sayfa | 15 | 58 |
| Layout | 4 | 4 |
| Atom / Molekül / Organizma | 15 / 12 / 8 | 19 / 35 / 52 |
| Pinia store | 5 | 6 |
| Composable | 6 | 12 |
| Middleware | 3 | 5 |
| Dinamik / iç içe rota | 4 | 13 dinamik, 2 iç içe |
| Express GET ucu | 12 | 25 |
| Firestore koleksiyonu | 4 | 7 |
| SSR / SSG / CSR kuralı | 6 / 4 / 2 | 14 / 39 / 10 |
| TypeScript tipi | 12 | 103 |
| Ekran genişliği kırılımı | 3 | 575, 767, 1023 ve 1279 px |
| Doğrulanan form | 4 | 10 |
| Ürün / Kategori / Marka | 100 / 10 / 8 | 527 / 12 / 10 |
| Git commit | 50 | 120+ |

## 7. Ek puan maddeleri

| Madde | Durum |
|---|---|
| Birim testleri | Var: 52 test |
| Lighthouse performans ≥ 80 | Var: beş sayfada telefon 93–100, masaüstü 100 |
| Karanlık tema | Var: menü düğmesinin yanındaki ay simgesi |
| Erişilebilirlik | Klavye odağı, `aria` etiketleri, "İçeriğe geç" bağlantısı |
| Canlı yayın, çoklu dil | Yapılmadı |

## 8. Bilinen eksikler

- Ödeme demodur; gerçek ödeme alınmaz, kart bilgisi saklanmaz.
- Siparişin durumu değişmez, iade talebi oluşturulamaz.
- Üye olmadan verilen sipariş, sipariş takibinde görünmez.
- İletişim formu ve e-bülten bir yere gönderilmez.
- Mağaza haritası çizimdir, gerçek harita servisi değildir.
- Orijinalde her ürünün 4–6 fotoğrafı var, burada 1–2 fotoğraf var.
- Vans'ın yazı tipi özel lisanslıdır; yerine benzeri olan Hanken Grotesk ve Barlow Semi Condensed kullanılır.
- Hediye rehberi videoları Vans'ın adresinden yüklenir; internet yoksa yerel video veya fotoğraf gösterilir.

## 9. Diğer belgeler

| Dosya | İçinde ne var |
|---|---|
| [docs/DETAYLAR.md](docs/DETAYLAR.md) | API uçları, Lighthouse tablosu, sayfaların ayrıntıları |
| [RAPOR.md](RAPOR.md) | Kısa proje raporu |
| [AI-LOG.md](AI-LOG.md) | Yapay zeka kullanım günlüğü |
| [AGENTS.md](AGENTS.md) | Yapay zeka ajanı kuralları |
| [SAVUNMA.md](SAVUNMA.md) | Savunma notları |
| [FIREBASE-KURULUM.md](FIREBASE-KURULUM.md) | Firebase kurulumu |

Kodun büyük bölümü yapay zeka asistanıyla (Claude) yazıldı; bu durum gizlenmez ve AI-LOG.md içinde kayıt kayıt anlatılır.
