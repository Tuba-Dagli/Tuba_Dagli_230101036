# Firebase kurulumu (adım adım)

Firebase olmadan da site çalışır. `.env` içindeki Firebase alanları boşsa **demo modu** devreye girer; veriler tarayıcıda saklanır.

Gereksinim belgesi gerçek Firebase Auth + Firestore kullanımını istediği için teslimden önce aşağıdaki adımları **kendin** yap.

> Ders kuralı: API anahtarları ve Firebase yapılandırması yapay zeka ajanına verilmez. Değerleri yalnızca `.env` dosyana yaz. `.env` git'e girmez.

## 1. Proje oluştur
1. https://console.firebase.google.com adresine Google hesabınla gir.
2. **Proje oluştur / Create a project** düğmesine tıkla. Ad olarak örneğin `vans-klon` yaz.
3. Google Analytics'i kapatabilirsin. **Oluştur** düğmesine bas.

## 2. E-posta/Parola girişini aç
1. Sol menüden **Build → Authentication → Get started** yolunu izle.
2. **Sign-in method** sekmesinde **Email/Password** seçeneğini aç ve kaydet.

## 3. Firestore veritabanını oluştur
1. **Build → Firestore Database → Create database** yolunu izle.
2. Konum olarak `eur3 (europe-west)` seçebilirsin.
3. Başlangıç modu olarak **production mode** seç.

## 4. Güvenlik kurallarını yayımla
1. Firestore ekranında **Rules** sekmesini aç.
2. Projedeki `firestore.rules` dosyasının tüm içeriğini kopyalayıp oradakinin yerine yapıştır.
3. **Publish** düğmesine bas.

Kurallar şunları sağlar:
- Kullanıcı yalnızca kendi profil, sepet, favori, adres ve siparişine erişir.
- Siparişler sonradan değiştirilemez.
- Yorumları herkes okuyabilir.

## 5. Web uygulaması ekle ve değerleri `.env` dosyasına yaz
1. **Proje ayarları** (dişli simgesi) → **Genel** sekmesi → **Uygulamalarınız** bölümünde web simgesine (`</>`) tıkla.
2. Uygulamaya bir ad ver (ör. `vans-klon-web`). Hosting'i seçmeden **Kaydet** düğmesine bas.
3. Ekranda bir `firebaseConfig` nesnesi görünür.

**Kolay yol:** `firebaseConfig` kodunu kopyala (kod kutusunun sağ üstündeki kopyala simgesi), sonra `FIREBASE-AYARLA.bat` dosyasına çift tıkla. Betik kopyalanan koddan değerleri okuyup `.env` dosyasını yazar (eskisini `.env.yedek` olarak saklar) ve ardından 6. adımdaki örnek veriyi ekler. Değerler ekrana yazılmaz.

**Elle yapmak istersen:** Değerleri `vans-nuxt\.env` dosyasında karşılık gelen satırlara yaz:

| firebaseConfig alanı | .env satırı |
|---|---|
| `apiKey` | `NUXT_PUBLIC_FIREBASE_API_KEY=` |
| `authDomain` | `NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN=` |
| `projectId` | `NUXT_PUBLIC_FIREBASE_PROJECT_ID=` |
| `storageBucket` | `NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET=` |
| `messagingSenderId` | `NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=` |
| `appId` | `NUXT_PUBLIC_FIREBASE_APP_ID=` |

`.env` dosyası `1-KURULUM-VE-KONTROL.bat` ilk çalıştırıldığında `.env.example` dosyasından kopyalanır. Not Defteri ile açıp düzenleyebilirsin. Değerleri tırnak işareti kullanmadan yaz.

## 6. Test kullanıcısı ve örnek siparişi ekle
1. `FIREBASE-ORNEK-VERI.bat` dosyasına çift tıkla (ya da `npm run seed:firebase` komutunu çalıştır).
2. Betik şunları oluşturur:
   - `.env` içindeki `SEED_USER_EMAIL` / `SEED_USER_PASSWORD` bilgileriyle bir test kullanıcısı (varsayılan: `test@vansklon.dev` / `Test12345`),
   - bu kullanıcıya ait bir adres ve örnek bir sipariş,
   - bir yorum ve favoriler.
3. Firestore ekranında `users`, `addresses`, `orders`, `reviews`, `favorites` koleksiyonlarının oluştuğunu görebilirsin. `carts` koleksiyonu, sitede giriş yapıp sepete ürün eklenince oluşur.

## 7. Siteyi Firebase ile çalıştır
1. Açık bir site penceresi varsa kapat.
2. `2-BASLAT.bat` dosyasına çift tıkla. Nuxt `.env` dosyasını yalnızca açılışta okur.
3. Giriş sayfasındaki "Demo modu" notu artık görünmez.
4. Hesabım → Profilim sayfasının altında "Veri kaynağı: Firebase" yazar.
5. Test kullanıcısıyla giriş yapıp Siparişlerim sayfasında örnek siparişi görebilirsin.

## Sık karşılaşılan sorunlar

| Sorun | Çözüm |
|---|---|
| `auth/operation-not-allowed` | 2. adımda E-posta/Parola girişi açılmamış. |
| `permission-denied` / "Missing or insufficient permissions" | 4. adımdaki kurallar yayımlanmamış ya da eksik kopyalanmış. |
| Değerleri girdim ama site hâlâ demo modunda | `.env` dosyasını kaydettikten sonra siteyi kapatıp yeniden başlat. Satırların başında `#` olmamalı. |
| Seed betiği "Tohumlama başarısız" diyor | `.env` değerlerini ve 2–4. adımları kontrol et. |
