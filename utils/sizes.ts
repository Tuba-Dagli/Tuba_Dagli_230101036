// Beden tabloları: ürün sayfasındaki beden tablosu penceresi ve /beden-tablosu sayfası aynı veriyi kullanır.
// Değerler örnek verilerdir.

export interface SizeTable {
  caption: string
  headers: string[]
  rows: string[][]
}

export const ADULT_SHOES: SizeTable = {
  caption: 'Ayakkabı',
  headers: ['EU', 'UK', 'US', 'Ayak boyu (cm)'],
  rows: [
    ['35', '3', '4.5', '22.1'],
    ['36', '4', '5.5', '22.9'],
    ['37', '4.5', '6', '23.5'],
    ['38', '5.5', '7', '24.1'],
    ['39', '6', '7.5', '24.8'],
    ['40', '7', '8', '25.4'],
    ['41', '7.5', '8.5', '26.0'],
    ['42', '8.5', '9.5', '26.7'],
    ['43', '9.5', '10.5', '27.6'],
    ['44', '10', '11', '28.3'],
    ['45', '11', '12', '29.0'],
    ['46', '12', '13', '29.8']
  ]
}

export const ADULT_CLOTHES: SizeTable = {
  caption: 'Giyim',
  headers: ['Beden', 'Göğüs (cm)', 'Bel (cm)', 'Kalça (cm)'],
  rows: [
    ['XS', '82–86', '66–70', '86–90'],
    ['S', '87–94', '71–78', '91–96'],
    ['M', '95–102', '79–86', '97–102'],
    ['L', '103–110', '87–94', '103–108'],
    ['XL', '111–118', '95–102', '109–114'],
    ['XXL', '119–126', '103–110', '115–120']
  ]
}

export const KIDS_SHOES: SizeTable = {
  caption: 'Çocuk ayakkabı',
  headers: ['EU', 'UK', 'Yaş (yaklaşık)', 'Ayak boyu (cm)'],
  rows: [
    ['19', '3', '1', '11.5'],
    ['21', '4.5', '1–2', '12.7'],
    ['23', '6', '2–3', '14.0'],
    ['25', '8', '3–4', '15.4'],
    ['27', '9.5', '4–5', '16.7'],
    ['29', '11', '5–6', '18.0'],
    ['31', '12.5', '6–8', '19.3'],
    ['33', '1', '8–10', '20.6'],
    ['35', '2.5', '10–12', '21.9']
  ]
}

export const KIDS_CLOTHES: SizeTable = {
  caption: 'Çocuk giyim',
  headers: ['Beden', 'Yaş', 'Boy (cm)', 'Göğüs (cm)'],
  rows: [
    ['XS', '4–5', '104–110', '56–58'],
    ['S', '6–7', '116–122', '60–62'],
    ['M', '8–9', '128–134', '64–67'],
    ['L', '10–11', '140–146', '68–72'],
    ['XL', '12–13', '152–158', '73–77']
  ]
}
