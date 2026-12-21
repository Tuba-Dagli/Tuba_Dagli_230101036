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
  createdAt: string
}

export interface RegisterInput {
  firstName: string
  lastName: string
  email: string
  password: string
  newsletter: boolean
}
