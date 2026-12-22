// Kullanıcıya özel veri katmanının sözleşmeleri.
// İki uygulaması vardır: Firebase (services/firebase) ve anahtar girilmediğinde kullanılan demo (services/local).
import type {
  Address,
  AddressInput,
  AuthUser,
  CartItem,
  Order,
  RegisterInput,
  Review,
  ReviewInput,
  UserProfile
} from '~/types'

export type Unsubscribe = () => void

export type NewOrder = Omit<Order, 'id' | 'createdAt' | 'status'>

export interface AuthService {
  onChange(callback: (user: AuthUser | null) => void): Unsubscribe
  login(email: string, password: string): Promise<AuthUser>
  register(input: RegisterInput): Promise<AuthUser>
  logout(): Promise<void>
  resetPassword(email: string): Promise<void>
  /** Mevcut parola doğrulandıktan sonra yeni parola kaydedilir */
  changePassword(current: string, next: string): Promise<void>
  /** Üyelik iptali: parola doğrulanır, kullanıcı verisi (siparişler hariç) ve hesap silinir */
  deleteAccount(password: string): Promise<void>
}

export interface UserDataService {
  getProfile(uid: string): Promise<UserProfile | null>
  saveProfile(profile: UserProfile): Promise<void>
  getCart(uid: string): Promise<CartItem[]>
  saveCart(uid: string, items: CartItem[]): Promise<void>
  getFavorites(uid: string): Promise<string[]>
  saveFavorites(uid: string, ids: string[]): Promise<void>
  listAddresses(uid: string): Promise<Address[]>
  saveAddress(uid: string, input: AddressInput, id?: string): Promise<Address>
  deleteAddress(uid: string, id: string): Promise<void>
  listOrders(uid: string): Promise<Order[]>
  getOrder(uid: string, id: string): Promise<Order | null>
  createOrder(order: NewOrder): Promise<Order>
  /** Üye olmadan verilen sipariş: yalnızca yazılır, geri okunamaz (güvenlik kuralı) */
  createGuestOrder(order: NewOrder): Promise<Order>
  listProductReviews(productId: string): Promise<Review[]>
  listUserReviews(uid: string): Promise<Review[]>
  addReview(uid: string, authorName: string, input: ReviewInput): Promise<Review>
  deleteReview(uid: string, id: string): Promise<void>
}

export interface AppServices {
  mode: 'firebase' | 'demo'
  auth: AuthService
  data: UserDataService
}

/** Siparişler ve yorumlar istemcide yeniden eskiye sıralanır (Firestore'da birleşik dizin gerekmez) */
export const newestFirst = <T extends { createdAt: string }>(items: T[]): T[] =>
  [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
