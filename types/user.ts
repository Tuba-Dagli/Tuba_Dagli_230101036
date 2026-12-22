export interface AuthUser {
  uid: string
  email: string
  displayName: string
}

export interface UserProfile {
  uid: string
  email: string
  firstName: string
  lastName: string
  phone: string
  birthDate: string
  newsletter: boolean
  /** SMS ile ticari ileti izni (kayıt formundaki ikinci onay kutusu) */
  smsConsent?: boolean
  createdAt: string
}

export interface RegisterInput {
  firstName: string
  lastName: string
  email: string
  password: string
  /** Yalnızca rakamlar: 5321234567 */
  phone: string
  /** YYYY-AA-GG */
  birthDate: string
  newsletter: boolean
  smsConsent: boolean
}
