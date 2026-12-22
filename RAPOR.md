# VANS Klon — Kısa Proje Raporu

**Ders:** Web Programlama — Dönem Projesi · **Hedef site:** vans.com.tr · **Teknolojiler:** Nuxt 3, Vue 3, TypeScript, Pinia, Express, Firebase

Hedef site olarak vans.com.tr'yi seçtim. Sitede kampanya slaytları, spor sayfaları, hediye rehberi, bilgi tabanı, mağaza bulucu ve üye olmadan ödeme gibi farklı türde çok sayıda sayfa ve pencere olduğu için hem render modlarını hem de iki veri kaynağını gerçekten kullanmam gerekti. Teslimden önceki son kontrolde 51 birim testi, tip kontrolü, `nuxt build` ve `nuxt generate` hatasız tamamlandı.

## 1. Karşılaştığım zorluklar

**Kapsam.** Zorunlu sayfa listesine sitenin kendi sayfalarını da ekleyince 58 sayfa dosyası oldu. Mini sepet, filtre paneli, adres penceresi, giriş penceresi, hızlı önizleme ve bildirimleri ayrı ayrı yapmam gerekti. Hepsini masaüstü, tablet ve telefon genişliğinde tek tek denedim.

**Orijinal siteye benzetmek.** İlk sürümde görseller ve sayfa düzeni orijinale benzemiyordu. Hocamız sitenin görsellerini kullanmamıza izin verince ürünleri, görselleri, videoları ve metinleri orijinal siteye göre veri dosyalarında topladım. Bunları elle kopyalamak yerine JSON dosyalarına çeviren bir betik kullandım; 527 ürün, 106 liste sayfası, spor sayfaları, hediye rehberi ve bilgi tabanı tek komutla aktarıldı. Sonra her sayfayı orijinaliyle yan yana açıp duyuru şeridi, menü, footer, kargo kuralları, ürün sayfasındaki bölümler ve sepetteki "Misafir olarak ödeme" seçeneği gibi farkları düzelttim.

**Hidrasyon hataları.** Sepet, favoriler ve oturum tarayıcıda tutulduğu için SSR sayfalarında sunucunun gönderdiği HTML ile tarayıcıdaki ilk görüntü farklı çıkıyor, konsolda hidrasyon uyarısı oluşuyordu. Tarayıcı verisini `onNuxtReady` ile hidrasyon bittikten sonra yükleyince konsol temizlendi.

**İki veri kaynağı.** Katalog Express API'sinden, kullanıcıya özel veri Firebase'den geliyor. Firebase anahtarları yokken de projenin çalışabilmesi için servis katmanını ortak bir arayüzün arkasına aldım; anahtar girilmediğinde aynı arayüzü tarayıcı belleğiyle uygulayan bir demo modu devreye giriyor. Misafir siparişleri için ayrı bir `guestOrders` koleksiyonu açtım: herkes yazabiliyor ama kimse okuyamıyor.

**Küçük ama zaman alan hatalar.** 3000 portundaki siteden 3001'deki API'ye giden istekler bazı ortamlarda engellendi; `/api` isteklerini Nuxt üzerinden yönlendirerek çözdüm. Seri ve kampanya sayfalarında ürün listesi boş geliyordu; sebebi sayfa ile listeleme bileşeninin aynı `useAsyncData` anahtarını kullanmasıydı. Hediye rehberinde videolar sayfa sunucudan geldiğinde kendiliğinden başlamıyordu; videoları sessize alıp elle başlatınca ve yavaş bağlantı için yerel yedek ekleyince düzeldi.

## 2. Yapay zekanın katkısı

Projede Claude'u (Anthropic) kodlama ajanı olarak kullandım. Hangi istekleri verdiğim ve ne çıktı aldığım `AI-LOG.md` dosyasında kayıt kayıt yazılı.

- Gereksinim belgesini kontrol listesine çevirdi; kod yazılmadan önce klasör yapısını ve Atomic Design katmanlarını birlikte planladık.
- Bileşenlerin, sayfaların, store'ların, Express API'sinin ve Firestore kurallarının büyük kısmının ilk sürümünü yazdı.
- Veri dosyalarını JSON'a aktaran betiği ve 40 Vitest testini yazdı. Testler, aktarılan içerikteki her bağlantının ve ürünün gerçekten var olduğunu da kontrol ediyor.
- Proje benim bilgisayarımda çalışırken sayfaları tarayıcıda açıp orijinal siteyle karşılaştırdı, bulduğu farkları düzeltti.
- README, kurulum betikleri ve rapor gibi belgelerin taslaklarını hazırladı; bu raporun taslağı da onunla hazırlandı, son hâlini ben düzenledim.

Benim payım: siteyi ve kapsamı seçmek, ajana neyi nasıl yapacağını söylemek, çıktıları kendi bilgisayarımda çalıştırıp denemek, orijinal siteden farklı kalan yerleri fark edip düzelttirmek, Firebase kurulumunu yapmak, demo videosunu çekmek ve savunmaya hazırlanmak.

## 3. Yapay zekanın yetersiz kaldığı noktalar

- **Denenmeden yazılan kod.** İlk sürüm çalıştırılmadan yazıldığı için tip hatası, anahtar çakışması ve hidrasyon sorunu ancak proje benim bilgisayarımda çalışınca ortaya çıktı.
- **İlk çözümün tutmaması.** Hidrasyon sorununda ilk önerdiği çözüm işe yaramadı, ikinci denemede düzeldi. Bu yüzden her değişikliği çalıştırıp görmeden kabul etmedim.
- **Görsel benzerlik.** Kendi seçtiği yer tutucu çizimler ve stok fotoğraflar orijinale benzemiyordu; bunu ben fark ettim. Orijinalde olan ama ilk sürümde eksik kalan yerleri (misafir olarak ödeme, footer'ın alt satırı, ürün sayfasındaki bölümler) de siteyi kendim gezerken buldum.
- **Yapamadıkları.** Firebase projesini kuramadı, çünkü anahtarlar kural gereği ajana verilmedi. Videoyu çekemez, savunmayı benim yerime yapamaz; kodu kendim açıklayabilmek için her bölümü ayrıca çalıştım.
- **Commit geçmişi.** Kodun büyük kısmı uzun oturumlarda üretildiği için commit'leri sonradan konularına göre ayırdım. Her commit'te yapay zekanın ortak yazar olarak görünmesini bilerek bıraktım.
