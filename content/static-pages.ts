// Statik sayfa metinleri (Gizlilik Politikası, Kullanım Koşulları). Veri dosyalarında bulunmayan bu iki sayfa dışındaki
// bilgi sayfaları veri dosyalarından aktarılır: content/help-center.json, content/agreements.json, content/about.json.
// Tamamı bu proje için yazılmış örnek metinlerdir;
// hedef sitenin metinleri kopyalanmamıştır ve hukuki geçerliliği yoktur.
import type { StaticPageContent } from '~/types'

const DEMO_NOTE = 'Bu metin eğitim amaçlı bir klon projesi için hazırlanmış örnek bir metindir ve hukuki bağlayıcılığı yoktur.'

export const STATIC_PAGES: Record<string, StaticPageContent> = {
  'gizlilik-politikasi': {
    slug: 'gizlilik-politikasi',
    title: 'Gizlilik Politikası',
    description: 'Hangi verileri neden işlediğimizi ve nasıl koruduğumuzu açıklıyoruz.',
    sections: [
      { heading: 'Genel', paragraphs: [DEMO_NOTE, 'Gizliliğine önem veriyoruz. Yalnızca hizmeti sunmak için gerekli verileri işleriz.'] },
      {
        heading: 'Topladığımız veriler',
        paragraphs: [
          'Üyelik sırasında ad, soyad ve e-posta adresi; sipariş sırasında teslimat adresi ve telefon numarası alınır.',
          'Kart numarası saklanmaz; siparişe yalnızca kartın son dört hanesi yazılır.'
        ]
      },
      {
        heading: 'Verilerin saklanması',
        paragraphs: [
          'Hesap verileri Firebase Authentication ve Cloud Firestore üzerinde, yalnızca hesap sahibinin erişebileceği güvenlik kurallarıyla saklanır.',
          'Demo modunda veriler yalnızca kullandığın tarayıcının yerel belleğinde tutulur.'
        ]
      },
      { heading: 'Hakların', paragraphs: ['Hesabım sayfasından bilgilerini güncelleyebilir, adreslerini ve yorumlarını silebilirsin.'] }
    ]
  },
  'kullanim-kosullari': {
    slug: 'kullanim-kosullari',
    title: 'Kullanım Koşulları',
    description: 'Siteyi kullanırken geçerli olan kurallar.',
    sections: [
      { heading: 'Kapsam', paragraphs: [DEMO_NOTE, 'Siteyi kullanan herkes bu koşulları kabul etmiş sayılır.'] },
      { heading: 'Hesap güvenliği', paragraphs: ['Parolanı kimseyle paylaşma. Hesabında yapılan işlemlerden sen sorumlusun.'] },
      { heading: 'İçerik', paragraphs: ['Ürün açıklamaları ve görseller örnektir; gerçek bir ürünü temsil etmez.'] },
      { heading: 'Değişiklikler', paragraphs: ['Koşullar gerektiğinde güncellenebilir; güncel metin her zaman bu sayfadadır.'] }
    ]
  }
}

export function getStaticPage(slug: string): StaticPageContent {
  const page = STATIC_PAGES[slug]
  if (!page) throw new Error(`Statik sayfa bulunamadı: ${slug}`)
  return page
}
