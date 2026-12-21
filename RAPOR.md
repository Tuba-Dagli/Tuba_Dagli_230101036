# VANS Klon — Kısa Proje Raporu

**Ders:** Web Programlama — Dönem Projesi · **Hedef site:** vans.com.tr · **Teknolojiler:** Nuxt 3, Vue 3, TypeScript, Pinia, Express, Firebase

Bu proje, vans.com.tr'nin ön yüzünün eğitim amaçlı klonudur ve ders gereksinim belgesine göre geliştirildi. Son kontrolde 40 birim testinin tümü, tip kontrolü, `nuxt build` ve `nuxt generate` hatasız tamamlandı. Rapor, belgenin istediği üç başlıktan oluşur.

## 1. Karşılaşılan zorluklar

- **Tüm sayfa ve pencereleri kapsamak.** Zorunlu sayfa listesine hedef sitenin ek sayfaları (mağazalar, sporcular, hediye rehberi…) eklenince 54 sayfa dosyası çıktı. Mini sepet, filtre paneli, adres penceresi, giriş modalı, hızlı önizleme ve bildirimler ayrıca yapıldı. Hepsi mobil, tablet ve masaüstünde denendi.
- **Görseller ve içerik kaynağı.** İlk sürümlerde telif kuralı gereği kodla çizilen yer tutucular, ardından Unsplash fotoğrafları kullanıldı; ama sonuç orijinale benzemiyordu. Hoca hedef sitenin görsellerinin kullanılmasına izin verince, görselleri, videoları, metinleri ve sayfa düzenleri gerçek siteye göre hazırlanmış olan ilk ödevimizi (Vue + Vite) temel aldık. Veriyi elle kopyalamak yerine ilk ödevin veri dosyalarını okuyup API'nin JSON dosyalarına çeviren bir betik yazıldı; böylece 527 ürün, 106 liste sayfası, spor sayfaları, hediye rehberi, bilgi tabanı ve sözleşmeler tek komutla aktarıldı.
- **Orijinal yapıya benzetmek.** Ana sayfa ilk sürümde fazladan bölümler içeriyordu. Orijinaldeki gibi tam ekran slayt ve Kadın/Erkek/Çocuk kutularına sadeleştirildi; listeleme 3 sütuna ve orijinaldeki kart düzenine getirildi. Spor, hediye rehberi, bilgi tabanı, sözleşme, Hakkımızda ve mağaza bulucu sayfaları ilk ödevdeki düzenle bölüm bölüm yeniden kuruldu.
- **Render modları ve hidrasyon.** Sepet, favori ve oturum tarayıcıda tutulduğu için SSR sayfalarında sunucu HTML'i ile ilk görüntü farklı çıktı ve konsolda hidrasyon uyarıları oluştu. Tarayıcı verisi `onNuxtReady` ile hidrasyon bittikten sonra yüklenince konsol temizlendi.
- **İki veri kaynağı ve gizlilik.** Katalog Express'ten, kullanıcı verisi Firebase'den geliyor. Firebase anahtarları kural gereği yapay zekaya verilemediği için servis katmanı ortak bir sözleşme (interface) arkasına alındı. Anahtar yokken aynı arayüzü tarayıcı belleğiyle uygulayan bir demo modu yazıldı.
- **Farklı portlar.** 3000 portundaki siteden 3001 portundaki API'ye giden istekler bazı ortamlarda engellendi. `/api` ve `/media` istekleri Nuxt üzerinden API'ye aktarıldı (proxy).
- **Veri anahtarı çakışması.** Seri ve kampanya sayfalarında ürün listesi boş görünüyordu. Sayfa ile listeleme bileşeni aynı `useAsyncData` anahtarını kullanıyordu; listeleme anahtarına önek eklendi.
- **Tip güvenliği.** `strict` TypeScript ve `any` yasağıyla `nuxi typecheck`, bir eklentideki `$services` nesnesini `unknown` buldu. Tipli `useServices()` fonksiyonuyla düzeltildi.

## 2. Yapay zekanın katkısı

Projede Claude (Anthropic) kullandım; kullanım `AI-LOG.md` dosyasında 25 kayıtla belgelendi.

- Gereksinim belgesini bir kontrol listesine çevirdi ve kod yazmadan önce mimariyi planladı.
- Kodun büyük kısmını yazdı:
  - 100 bileşen (19 atom, 30 molekül, 51 organizma), 54 sayfa ve 4 şablon,
  - 6 Pinia store, 12 composable ve 4 middleware,
  - 23 uçlu Express API'si ve Firestore güvenlik kuralları.
- İlk ödevin verisini Nuxt projesine aktaran betiği yazdı: 527 ürün, 106 liste sayfası, 12 kategori, 10 seri, 16 mağaza, 26 içerik sayfası ve 12 hediye önerisi.
- 40 Vitest testini (aktarılan içerikteki her bağlantının ve ürünün geçerli olduğunu kontrol eden testler dahil), README, AGENTS.md ve AI-LOG.md dosyalarını, Firebase kurulum rehberini ve savunma notlarını yazdı.
- Proje benim bilgisayarımda çalışırken tarayıcıda uçtan uca test etti ve bulduğu hataları düzeltti.
- Etik sınırı korudu: hocanın izni gelene kadar orijinal logo ve fotoğrafları kullanmadı; izin gelince içerik ilk ödevden aktarıldı ve bu karar AI-LOG'a yazıldı.

Benim rolüm hedef siteyi seçmek, gereksinimleri vermek ve yapay zekayı yönlendirmekti. Kurulum ve kontrol betiğini kendi bilgisayarımda çalıştırıp sonuçları paylaştım. Firebase kurulumu, demo videosu ve sözlü savunma da bana aittir.

## 3. Yapay zekanın yetersiz kaldığı noktalar

- **Kör yazılan kod.** Yapay zeka ilk sürümü kendi ortamında derlemeden yazdı. Tip hatası, anahtar çakışması ve hidrasyon sorunu ancak proje benim bilgisayarımda çalışınca ortaya çıktı.
- **Yanlış ilk çözüm.** Hidrasyon sorununda ilk önerisi (`app:mounted`) işe yaramadı; ikinci denemede düzeldi. Bu, üretilen kodun her seferinde çalıştırılıp denenmesi gerektiğini gösterdi.
- **Uydurma kullanım.** Var olmayan bir paket veya API kullanımı görülmedi; hatalar mantık ve zamanlama hatalarıydı.
- **Görsel benzerlik.** İlk ürettiği SVG çizimler ve sonra seçtiği stok fotoğraflar orijinal siteye benzemedi; bunu ben fark ettim. Sonunda ilk ödevin gerçek siteye göre hazırlanmış görselleri ve düzeni aktarıldı.
- **Küçük metin hataları.** Üretilen örnek açıklamalarda cümle başı küçük harf gibi hatalar vardı; sonradan düzeltildi.
- **Yapamadığı işler.** Firebase projesini kuramaz, çünkü anahtarlar ajana verilmez. Demo videosunu çekemez ve sözlü savunmayı benim yerime yapamaz. Kodu anlamam için savunma notları (`SAVUNMA.md`) hazırlattım.
- **Commit geçmişi.** Kod tek oturumda üretildiği için commit geçmişi, kodu mimari sırayla anlamlı parçalara bölen bir betikle oluşturuldu. Bu durum README ve AI-LOG'da açıkça yazılıdır; her commit'te yapay zeka ortak yazar olarak görünür.
