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
