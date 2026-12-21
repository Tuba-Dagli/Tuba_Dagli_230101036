// Firebase hata kodlarını kullanıcıya gösterilecek Türkçe mesajlara çevirir
const MESSAGES: Record<string, string> = {
  'auth/invalid-credential': 'E-posta adresi veya parola hatalı.',
  'auth/wrong-password': 'E-posta adresi veya parola hatalı.',
  'auth/user-not-found': 'Bu e-posta adresiyle kayıtlı bir hesap bulunamadı.',
  'auth/email-already-in-use': 'Bu e-posta adresiyle zaten bir hesap var.',
  'auth/invalid-email': 'Geçerli bir e-posta adresi girin.',
  'auth/weak-password': 'Parola en az 6 karakter olmalıdır.',
  'auth/too-many-requests': 'Çok fazla deneme yapıldı. Lütfen biraz sonra tekrar deneyin.',
  'auth/network-request-failed': 'Bağlantı hatası. İnternet bağlantınızı kontrol edin.',
  'permission-denied': 'Bu işlem için yetkiniz yok.',
  unavailable: 'Veritabanına şu anda ulaşılamıyor.'
}

export function firebaseErrorMessage(error: unknown): string {
  if (typeof error === 'object' && error !== null && 'code' in error) {
    const code = String((error as { code: unknown }).code)
    if (MESSAGES[code]) return MESSAGES[code]
  }
  return error instanceof Error ? error.message : 'Beklenmeyen bir hata oluştu.'
}
