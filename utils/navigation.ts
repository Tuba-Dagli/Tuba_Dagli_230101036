// Menü ve footer bağlantıları. Statik tutulur: başlık/altbilgi API'ye bağlı olmadığından
// SSG sayfaları Express çalışmıyorken de üretilebilir.
import type { NavGroup, NavLink } from '~/types'

export interface MenuTab {
  key: string
  label: string
  groups: NavGroup[]
}

export const SERIES_LINKS: NavLink[] = [
  { label: 'Old Skool', to: '/marka/old-skool' },
  { label: 'Authentic', to: '/marka/authentic' },
  { label: 'Sk8-Hi', to: '/marka/sk8-hi' },
  { label: 'Slip-On', to: '/marka/slip-on' },
  { label: 'Era', to: '/marka/era' },
  { label: 'Knu Skool', to: '/marka/knu-skool' },
  { label: 'Half Cab', to: '/marka/half-cab' },
  { label: 'MTE', to: '/marka/mte' }
]

export const SPORT_LINKS: NavLink[] = [
  { label: 'Kaykay', to: '/spor/kaykay' },
  { label: 'BMX', to: '/spor/bmx' },
  { label: 'Snow', to: '/spor/snow' },
  { label: 'Sörf', to: '/spor/sorf' }
]

// Menü sekmeleri orijinal sitenin çekmece menüsüyle aynıdır (Öne Çıkanlar, Kadın, Erkek, Çocuk);
// bağlantılar veri dosyalarından aktarılan liste sayfalarını (/koleksiyon/…) ve spor sayfalarını açar.
export const MENU_TABS: MenuTab[] = [
  {
    key: 'one-cikanlar',
    label: 'Öne Çıkanlar',
    groups: [
      { label: 'Kışa Hazır', to: '/koleksiyon/kisa-hazir', children: [] },
      {
        label: 'Özel Koleksiyonlar',
        children: [
          { label: 'Tümünü Gör', to: '/koleksiyon/ozel-koleksiyonlar' },
          { label: 'KPop Demon Hunters', to: '/koleksiyon/kpop-demon-hunters' },
          { label: 'SZA', to: '/koleksiyon/vansza' },
          { label: 'Pringle Of Scotland', to: '/koleksiyon/pringle-of-scotland' },
          { label: 'A.O.D. By Slam Jam', to: '/koleksiyon/aod-slam-jam' },
          { label: 'Music T-Shirts', to: '/koleksiyon/music-t-shirts' }
        ]
      },
      {
        label: 'Aksiyon Sporları',
        children: [
          { label: 'Kaykay', to: '/spor/kaykay' },
          { label: 'BMX', to: '/spor/bmx' },
          { label: 'Snow', to: '/spor/snow' },
          { label: 'Sörf', to: '/spor/sorf' }
        ]
      },
      {
        label: 'Yeni Gelenler',
        children: [
          { label: 'Tümünü Gör', to: '/koleksiyon/yeni-gelenler' },
          { label: 'Yeni Gelen Ayakkabılar', to: '/koleksiyon/yeni-gelen-ayakkabilar' },
          { label: 'Yeni Gelen Giyim', to: '/koleksiyon/yeni-gelen-giyim' },
          { label: 'Yeni Gelen Aksesuarlar', to: '/koleksiyon/yeni-gelen-aksesuarlar' }
        ]
      },
      {
        label: 'Çok Satanlar',
        children: [
          { label: 'Tümünü Gör', to: '/koleksiyon/cok-satanlar' },
          { label: 'Çok Satan Ayakkabılar', to: '/koleksiyon/cok-satan-ayakkabilar' },
          { label: 'Çok Satan Giyim', to: '/koleksiyon/cok-satan-giyim' },
          { label: 'Çok Satan Aksesuarlar', to: '/koleksiyon/cok-satan-aksesuarlar' }
        ]
      },
      { label: 'Vans Premium', to: '/koleksiyon/vans-premium', children: [] },
      {
        label: 'Outlet',
        children: [
          { label: 'Tümünü Gör', to: '/koleksiyon/outlet' },
          { label: 'Kadın Outlet', to: '/koleksiyon/kadin-outlet' },
          { label: 'Erkek Outlet', to: '/koleksiyon/erkek-outlet' },
          { label: 'Çocuk Outlet', to: '/koleksiyon/cocuk-outlet' }
        ]
      },
      {
        label: 'Ayakkabılar',
        children: [
          { label: 'Tümünü Gör', to: '/koleksiyon/ayakkabilar' },
          { label: 'Old Skool', to: '/koleksiyon/old-skool' },
          { label: 'Authentic', to: '/koleksiyon/authentic' },
          { label: 'Sk8-Hi', to: '/koleksiyon/sk8-hi' },
          { label: 'Slip-On', to: '/koleksiyon/slip-on' },
          { label: 'Era', to: '/koleksiyon/era' },
          { label: 'Knu Skool', to: '/koleksiyon/knu-skool' }
        ]
      },
      { label: 'Giyim', to: '/koleksiyon/giyim', children: [] },
      { label: 'Aksesuarlar', to: '/koleksiyon/aksesuarlar', children: [] }
    ]
  },
  {
    key: 'kadin',
    label: 'Kadın',
    groups: [
      { label: 'Tümünü Gör', to: '/koleksiyon/kadin', children: [] },
      {
        label: 'Ayakkabılar',
        children: [
          { label: 'Classics', to: '/koleksiyon/kadin-classic' },
          { label: 'Kaykay', to: '/koleksiyon/kadin-kaykay' },
          { label: 'Bilekli Ayakkabılar', to: '/koleksiyon/kadin-bilekli' },
          { label: 'Bileksiz Ayakkabılar', to: '/koleksiyon/kadin-bileksiz' },
          { label: 'MTE', to: '/koleksiyon/kadin-mte' },
          { label: 'Sandalet Ve Terlik', to: '/koleksiyon/kadin-sandalet-terlik' }
        ]
      },
      {
        label: 'Giyim',
        children: [
          { label: 'Tümünü Gör', to: '/koleksiyon/kadin-giyim' },
          { label: 'Hoodie & Sweatshirtler', to: '/koleksiyon/kadin-hoodie-sweatshirt' },
          { label: 'T-Shirt & Üst Giyim', to: '/koleksiyon/kadin-tshirt-ust-giyim' },
          { label: 'Pantolon & Jean', to: '/koleksiyon/kadin-pantolon-jean-sort' },
          { label: 'Elbise & Etek', to: '/koleksiyon/kadin-elbise-etek' },
          { label: 'Ceket & Mont', to: '/koleksiyon/kadin-mont-ceket' }
        ]
      },
      {
        label: 'Aksesuarlar',
        children: [
          { label: 'Tümünü Gör', to: '/koleksiyon/kadin-aksesuarlar' },
          { label: 'Çanta & Sırt Çantası', to: '/koleksiyon/kadin-canta-sirt-cantasi' },
          { label: 'Şapka & Bere', to: '/koleksiyon/kadin-sapka-bere' },
          { label: 'Çorap', to: '/koleksiyon/kadin-corap' },
          { label: 'Diğer Aksesuarlar', to: '/koleksiyon/kadin-diger-aksesuar' }
        ]
      }
    ]
  },
  {
    key: 'erkek',
    label: 'Erkek',
    groups: [
      { label: 'Tümünü Gör', to: '/koleksiyon/erkek', children: [] },
      {
        label: 'Ayakkabılar',
        children: [
          { label: 'Tümünü Gör', to: '/koleksiyon/erkek-ayakkabilar' },
          { label: 'Classics', to: '/koleksiyon/erkek-classics' },
          { label: 'Kaykay', to: '/koleksiyon/erkek-kaykay' },
          { label: 'Bilekli Ayakkabılar', to: '/koleksiyon/erkek-bilekli' },
          { label: 'Bileksiz Ayakkabılar', to: '/koleksiyon/erkek-bileksiz' },
          { label: 'MTE', to: '/koleksiyon/erkek-mte' },
          { label: 'Sandalet Ve Terlik', to: '/koleksiyon/erkek-sandalet-terlik' }
        ]
      },
      {
        label: 'Giyim',
        children: [
          { label: 'Tümünü Gör', to: '/koleksiyon/erkek-giyim' },
          { label: 'Hoodie & Sweatshirtler', to: '/koleksiyon/erkek-hoodie-sweatshirt' },
          { label: 'T-Shirt & Gömlek', to: '/koleksiyon/erkek-tshirt-gomlek' },
          { label: 'Pantolon & Jean', to: '/koleksiyon/erkek-pantolon-jean' },
          { label: 'Ceket & Mont', to: '/koleksiyon/erkek-ceket-mont' },
          { label: 'Şort', to: '/koleksiyon/erkek-sort' }
        ]
      },
      {
        label: 'Aksesuarlar',
        children: [
          { label: 'Tümünü Gör', to: '/koleksiyon/erkek-aksesuarlar' },
          { label: 'Çanta & Sırt Çantası', to: '/koleksiyon/erkek-canta-sirt-cantasi' },
          { label: 'Şapka & Bere', to: '/koleksiyon/erkek-sapka-bere' },
          { label: 'Çorap', to: '/koleksiyon/erkek-corap' },
          { label: 'Diğer Aksesuarlar', to: '/koleksiyon/erkek-diger-aksesuar' }
        ]
      }
    ]
  },
  {
    key: 'cocuk',
    label: 'Çocuk',
    groups: [
      { label: 'Tümünü Gör', to: '/koleksiyon/cocuk', children: [] },
      {
        label: 'Ayakkabılar',
        children: [
          { label: 'Tümünü Gör', to: '/koleksiyon/cocuk-ayakkabilar' },
          { label: 'Genç Ayakkabıları (8-14 Yaş)', to: '/koleksiyon/cocuk-genc-ayakkabilari' },
          { label: 'Çocuk Ayakkabıları (4-8 Yaş)', to: '/koleksiyon/cocuk-4-8-ayakkabilari' },
          { label: 'İlk Adım Ayakkabıları (1-4 Yaş)', to: '/koleksiyon/cocuk-ilk-adim-ayakkabilari' },
          { label: 'Bebek Ayakkabıları (0-1 Yaş)', to: '/koleksiyon/cocuk-bebek-ayakkabilari' }
        ]
      },
      { label: 'Giyim', to: '/koleksiyon/cocuk-giyim', children: [] },
      {
        label: 'Aksesuarlar',
        children: [
          { label: 'Tümünü Gör', to: '/koleksiyon/cocuk-aksesuarlar' },
          { label: 'Çanta & Sırt Çantası', to: '/koleksiyon/cocuk-canta-sirt-cantasi' },
          { label: 'Çorap', to: '/koleksiyon/cocuk-corap' },
          { label: 'Şapka Ve Bere', to: '/koleksiyon/cocuk-sapka-bere' },
          { label: 'Diğer Aksesuarlar', to: '/koleksiyon/cocuk-diger-aksesuar' }
        ]
      }
    ]
  }
]

// Menünün altındaki bağlantılar; "Üyelik" giriş yapılmamışsa giriş sayfasını açar
export const MENU_FOOTER_LINKS: NavLink[] = [
  { label: 'Üyelik', to: '/hesabim' },
  { label: 'Sipariş Takibi', to: '/siparis-takibi' },
  { label: 'Hediye Kartları', to: '/bilgi/hediye-cekleri' },
  { label: 'Bir mağaza bulun', to: '/magazalar' },
  { label: 'Yardım', to: '/sss' }
]

// Arama paneli (kutu boşken): Trend Olanlar etiketleri, üç model kartı ve yardım bağlantıları
export const SEARCH_TRENDS: NavLink[] = [
  { label: 'slip-on', to: '/koleksiyon/slip-on' },
  { label: 'knu-skool', to: '/koleksiyon/knu-skool' },
  { label: 'ayakkabılar', to: '/koleksiyon/ayakkabilar' },
  { label: 'sk8-hi', to: '/koleksiyon/sk8-hi' },
  { label: 'vans premium', to: '/koleksiyon/vans-premium' }
]

export const SEARCH_CARDS: Array<NavLink & { image: string }> = [
  { label: 'Knu Skool', to: '/koleksiyon/knu-skool', image: '/images/arama/search-first-banner.png' },
  { label: 'Authentic', to: '/koleksiyon/authentic', image: '/images/arama/search-second-banner.png' },
  { label: 'Classic Slip-On', to: '/koleksiyon/slip-on', image: '/images/arama/search-third-banner.png' }
]

export const SEARCH_HELP_LINKS: NavLink[] = [
  { label: 'Sipariş Takibi', to: '/siparis-takibi' },
  { label: 'Sık Sorulan Sorular', to: '/sss' },
  { label: 'Hediye Kartları', to: '/bilgi/hediye-cekleri' },
  { label: 'Mağazalar', to: '/magazalar' }
]

// Footer: hedef sitedeki beş başlık (Alışveriş, Spor, Markamız, Sipariş, Destek) ve aynı bağlantı mantığı
export const FOOTER_GROUPS: NavGroup[] = [
  {
    label: 'Alışveriş',
    children: [
      { label: 'Erkek', to: '/koleksiyon/erkek' },
      { label: 'Kadın', to: '/koleksiyon/kadin' },
      { label: 'Çocuk', to: '/koleksiyon/cocuk' },
      { label: 'Core Classics', to: '/koleksiyon/core-classics' },
      { label: 'Yeni Sezon', to: '/koleksiyon/yeni-gelenler' }
    ]
  },
  {
    label: 'Spor',
    children: [
      { label: 'Kaykay', to: '/spor/kaykay' },
      { label: 'BMX', to: '/spor/bmx' },
      { label: 'Surf', to: '/spor/sorf' },
      { label: 'Snow', to: '/spor/snow' }
    ]
  },
  {
    label: 'Markamız',
    children: [
      { label: 'Hakkımızda', to: '/hakkimizda' },
      { label: 'Sürdürülebilirlik', to: '/surdurulebilirlik' },
      { label: 'Vegan', to: '/vegan' }
    ]
  },
  {
    label: 'Sipariş',
    children: [
      { label: 'Sipariş Takibi', to: '/siparis-takibi' },
      { label: 'Teslimat & Kargo', to: '/teslimat-ve-kargo' },
      { label: 'İade Politikası', to: '/iade-ve-degisim' },
      { label: 'Beden Tablosu', to: '/beden-tablosu' }
    ]
  },
  {
    label: 'Destek',
    children: [
      { label: 'İletişim', to: '/iletisim' },
      { label: 'Sık Sorulan Sorular', to: '/sss' },
      { label: 'Beden Tablosu', to: '/beden-tablosu' },
      { label: 'Üyelik Sözleşmesi', to: '/uyelik-sozlesmesi' },
      { label: 'Çerez Politikası', to: '/cerez-politikasi' },
      { label: 'KVKK Aydınlatma Metni', to: '/kvkk-aydinlatma' },
      { label: 'Kampanya Koşulları', to: '/kampanya-kosullari' },
      { label: 'İşlem Rehberi', to: '/islem-rehberi' }
    ]
  }
]

export const LEGAL_LINKS: NavLink[] = [
  { label: 'KVKK Aydınlatma Metni', to: '/kvkk-aydinlatma' },
  { label: 'Ödeme', to: '/bilgi/odeme' },
  { label: 'Üyelik Sözleşmesi', to: '/uyelik-sozlesmesi' },
  { label: 'Çerez Politikası', to: '/cerez-politikasi' },
  { label: 'İşlem Rehberi', to: '/islem-rehberi' }
]

// Yardım merkezi ("Bilgi tabanı") sayfalarının sol menüsü — hedef sitedeki yardım sayfalarıyla aynı yapı
export const HELP_NAV: NavGroup[] = [
  { label: 'Bizimle iletişime geçin', to: '/iletisim', children: [] },
  { label: 'Kampanya Koşulları', to: '/kampanya-kosullari', children: [] },
  {
    label: 'Beden Tablosu',
    to: '/beden-tablosu',
    children: [
      { label: 'Erkek Beden Tablosu', to: '/beden-tablosu#erkek' },
      { label: 'Kadın Beden Tablosu', to: '/beden-tablosu#kadin' },
      { label: 'Çocuk Beden Tablosu', to: '/beden-tablosu#cocuk' }
    ]
  },
  {
    label: 'SSS',
    to: '/sss',
    children: [
      { label: 'Üyelik', to: '/sss#uyelik' },
      { label: 'Siparişler', to: '/sss#siparis' },
      { label: 'Ödeme', to: '/sss#odeme' },
      { label: 'Teslimat & Kargo', to: '/teslimat-ve-kargo' },
      { label: 'İade Politikası', to: '/iade-ve-degisim' },
      { label: 'Ürünler', to: '/sss#urun' }
    ]
  },
  { label: 'İşlem Rehberi', to: '/islem-rehberi', children: [] }
]

// Sözleşme ve yasal metin sayfalarının sol menüsü
export const LEGAL_NAV: NavGroup[] = [
  { label: 'KVKK Aydınlatma Metni', to: '/kvkk-aydinlatma', children: [] },
  { label: 'Mesafeli Satış Sözleşmesi', to: '/mesafeli-satis-sozlesmesi', children: [] },
  { label: 'Çerez Politikası', to: '/cerez-politikasi', children: [] },
  { label: 'Ön Bilgilendirme Formu', to: '/on-bilgilendirme-formu', children: [] },
  { label: 'Üyelik Sözleşmesi', to: '/uyelik-sozlesmesi', children: [] },
  { label: 'Gizlilik Politikası', to: '/gizlilik-politikasi', children: [] },
  { label: 'Kullanım Koşulları', to: '/kullanim-kosullari', children: [] }
]

export const ANNOUNCEMENTS: string[] = [
  '2500 TL ve üzeri alışverişlerde ücretsiz kargo',
  'Yeni üyelere özel %15 indirim',
  'Vade farksız 6 taksit!'
]

// Hesap menüsü: orijinal sitedeki sıra (Çıkış Yap ve Masterpass AccountSidebar'da eklenir)
export const ACCOUNT_LINKS: NavLink[] = [
  { label: 'Kullanıcı Bilgisi', to: '/hesabim' },
  { label: 'Adreslerim', to: '/hesabim/adreslerim' },
  { label: 'Siparişler', to: '/hesabim/siparislerim' },
  { label: 'İadeler', to: '/hesabim/iadeler' },
  { label: 'Parola Değiştir', to: '/hesabim/parola-degistir' },
  { label: 'Üyelik İptali', to: '/hesabim/uyelik-iptali' },
  { label: 'Favorilerim', to: '/hesabim/favorilerim' }
]
