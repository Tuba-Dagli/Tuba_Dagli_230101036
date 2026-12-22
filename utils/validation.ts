// Saf doğrulama kuralları — useFormValidation tarafından kullanılır, Vitest ile test edilir.
export type ValidationRule = (value: unknown) => string | true

const asText = (value: unknown): string => (typeof value === 'string' ? value.trim() : value == null ? '' : String(value))

export const rules = {
  required:
    (message = 'Bu alan zorunludur.'): ValidationRule =>
    (value) =>
      (typeof value === 'boolean' ? value : asText(value).length > 0) || message,

  email:
    (message = 'Geçerli bir e-posta adresi girin.'): ValidationRule =>
    (value) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(asText(value)) || message,

  minLength:
    (length: number, message?: string): ValidationRule =>
    (value) =>
      asText(value).length >= length || message || `En az ${length} karakter girin.`,

  password:
    (message = 'Parola en az 8 karakter olmalı, harf ve rakam içermelidir.'): ValidationRule =>
    (value) => {
      const text = asText(value)
      return (text.length >= 8 && /[a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(text) && /\d/.test(text)) || message
    },

  sameAs:
    (getOther: () => string, message = 'Parolalar eşleşmiyor.'): ValidationRule =>
    (value) =>
      asText(value) === getOther() || message,

  phone:
    (message = 'Telefon numarasını 5XX XXX XX XX biçiminde girin.'): ValidationRule =>
    (value) =>
      /^5\d{9}$/.test(asText(value).replace(/\D/g, '').replace(/^0/, '')) || message,

  postalCode:
    (message = 'Posta kodu 5 haneli olmalıdır.'): ValidationRule =>
    (value) =>
      asText(value) === '' || /^\d{5}$/.test(asText(value)) || message,

  cardNumber:
    (message = 'Geçerli bir kart numarası girin.'): ValidationRule =>
    (value) =>
      isValidCardNumber(asText(value)) || message,

  expiry:
    (message = 'Son kullanma tarihini AA/YY biçiminde girin.'): ValidationRule =>
    (value) =>
      isValidExpiry(asText(value)) || message,

  cvc:
    (message = 'CVC 3 haneli olmalıdır.'): ValidationRule =>
    (value) =>
      /^\d{3}$/.test(asText(value)) || message,

  tcKimlik:
    (message = 'Geçerli bir T.C. kimlik numarası girin.'): ValidationRule =>
    (value) =>
      isValidTcKimlik(asText(value)) || message,

  taxNumber:
    (message = 'Vergi numarası 10 haneli olmalıdır.'): ValidationRule =>
    (value) =>
      /^\d{10}$/.test(asText(value)) || message,

  birthDate:
    (message = 'Geçerli bir doğum tarihi seçin (en az 13 yaş).', today: Date = new Date()): ValidationRule =>
    (value) => {
      const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(asText(value))
      if (!match) return message
      const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])]
      const date = new Date(year, month - 1, day)
      // 31 Şubat gibi var olmayan günler başka bir tarihe kayar; bunları reddet
      if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return message
      let age = today.getFullYear() - year
      if (today.getMonth() < month - 1 || (today.getMonth() === month - 1 && today.getDate() < day)) age -= 1
      return (age >= 13 && age <= 120) || message
    },

  checked:
    (message = 'Devam etmek için onay vermelisiniz.'): ValidationRule =>
    (value) =>
      value === true || message
}

/** Luhn algoritması (test kart numaraları da geçer: 4111 1111 1111 1111) */
export function isValidCardNumber(input: string): boolean {
  const digits = input.replace(/\s|-/g, '')
  if (!/^\d{16}$/.test(digits)) return false
  let sum = 0
  for (let i = 0; i < digits.length; i += 1) {
    let digit = Number(digits[digits.length - 1 - i])
    if (i % 2 === 1) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
  }
  return sum % 10 === 0
}

/** "08/29" biçimi ve geçmiş tarih kontrolü */
export function isValidExpiry(input: string, now: Date = new Date()): boolean {
  const match = /^(\d{2})\/(\d{2})$/.exec(input)
  if (!match) return false
  const month = Number(match[1])
  const year = 2000 + Number(match[2])
  if (month < 1 || month > 12) return false
  const lastMoment = new Date(year, month, 0, 23, 59, 59)
  return lastMoment >= now
}

/** T.C. kimlik numarası: 11 hane, ilk hane 0 olamaz, 10. ve 11. haneler resmi algoritmayla hesaplanır */
export function isValidTcKimlik(input: string): boolean {
  if (!/^[1-9]\d{10}$/.test(input)) return false
  const d = input.split('').map(Number)
  const odd = d[0]! + d[2]! + d[4]! + d[6]! + d[8]!
  const even = d[1]! + d[3]! + d[5]! + d[7]!
  const tenth = (((odd * 7 - even) % 10) + 10) % 10
  const eleventh = d.slice(0, 10).reduce((sum, digit) => sum + digit, 0) % 10
  return d[9] === tenth && d[10] === eleventh
}

/** "12345678950" → "123******50": siparişte kimlik numarasının tamamı saklanmaz */
export function maskTcKimlik(input: string): string {
  return input.length === 11 ? `${input.slice(0, 3)}******${input.slice(-2)}` : ''
}
