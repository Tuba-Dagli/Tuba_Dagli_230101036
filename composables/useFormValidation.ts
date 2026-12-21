// Kural tabanlı istemci doğrulaması: alan bazında hata, dokunulma (touched) ve toplu doğrulama
import type { ValidationRule } from '~/utils/validation'

export function useFormValidation<T extends object>(form: T, schema: Partial<Record<keyof T, ValidationRule[]>>) {
  const errors = reactive({}) as Partial<Record<keyof T, string>>
  const touched = reactive({}) as Partial<Record<keyof T, boolean>>

  function validateField(field: keyof T): boolean {
    const fieldRules = schema[field] ?? []
    for (const rule of fieldRules) {
      const result = rule(form[field])
      if (result !== true) {
        errors[field] = result
        return false
      }
    }
    delete errors[field]
    return true
  }

  function validate(): boolean {
    let valid = true
    for (const field of Object.keys(schema) as Array<keyof T>) {
      touched[field] = true
      if (!validateField(field)) valid = false
    }
    return valid
  }

  function touch(field: keyof T): void {
    touched[field] = true
    validateField(field)
  }

  /** Dokunulmuş alanın hatası (ilk yazışta hata göstermemek için) */
  const errorOf = (field: keyof T): string => (touched[field] ? (errors[field] ?? '') : '')

  function reset(): void {
    for (const key of Object.keys(errors) as Array<keyof T>) delete errors[key]
    for (const key of Object.keys(touched) as Array<keyof T>) delete touched[key]
  }

  // Dokunulmuş alanlar değiştikçe hatayı canlı güncelle
  watch(
    () => ({ ...form }),
    () => {
      for (const field of Object.keys(touched) as Array<keyof T>) if (touched[field]) validateField(field)
    },
    { deep: true }
  )

  return { errors, touched, validate, validateField, touch, errorOf, reset }
}
