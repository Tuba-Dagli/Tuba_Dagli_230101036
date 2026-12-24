// Ülke seçimi sayfasının listesi (orijinal sayfadaki sırayla ve yazımıyla)
export interface Country {
  code: string
  name: string
  languages: string[]
}

export const COUNTRIES: Country[] = [
  { code: 'al', name: 'Arnavutluk', languages: ['English'] },
  { code: 'au', name: 'Australia', languages: ['English'] },
  { code: 'at', name: 'Austria', languages: ['German'] },
  { code: 'br', name: 'Brazil', languages: ['Portuguese'] },
  { code: 'be', name: 'Belgium', languages: ['Dutch', 'French', 'German'] },
  { code: 'ca', name: 'Canada', languages: ['English', 'French'] },
  { code: 'cz', name: 'Czechia', languages: ['English'] },
  { code: 'cn', name: 'China', languages: ['Chinese'] },
  { code: 'dk', name: 'Denmark', languages: ['English'] },
  { code: 'fi', name: 'Finland', languages: ['English'] },
  { code: 'fr', name: 'France', languages: ['French'] },
  { code: 'de', name: 'Germany', languages: ['German'] },
  { code: 'hk', name: 'Hong Kong', languages: ['English'] },
  { code: 'ie', name: 'Ireland', languages: ['English'] },
  { code: 'it', name: 'Italy', languages: ['Italian'] },
  { code: 'lv', name: 'Letonya', languages: ['English'] },
  { code: 'lt', name: 'Litvanya', languages: ['English'] },
  { code: 'lu', name: 'Luxembourg', languages: ['German', 'French'] },
  { code: 'my', name: 'Malaysia', languages: ['English'] },
  { code: 'mx', name: 'Mexico', languages: ['Spanish'] },
  { code: 'nl', name: 'Netherlands', languages: ['Dutch'] },
  { code: 'pl', name: 'Poland', languages: ['Polish'] },
  { code: 'pt', name: 'Portugal', languages: ['Portuguese'] },
  { code: 'gb', name: 'United Kingdom', languages: ['English'] },
  { code: 'sg', name: 'Singapore', languages: ['English'] },
  { code: 'es', name: 'Spain', languages: ['Spanish'] },
  { code: 'se', name: 'Sweden', languages: ['English'] },
  { code: 'ch', name: 'Switzerland', languages: ['German', 'French', 'Italian'] },
  { code: 'tr', name: 'Türkiye', languages: ['Türkçe'] },
  { code: 'us', name: 'United States', languages: ['English'] }
]
