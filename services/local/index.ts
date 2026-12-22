// Demo modu: Firebase anahtarları .env'e girilmediğinde kullanılır.
// Firestore koleksiyonlarının aynısını tarayıcının localStorage alanında taklit eder,
// böylece proje temiz bir kurulumdan sonra (anahtar olmadan da) uçtan uca çalışır.
// Örnek hesap: demo@vansklon.dev / Demo12345
import type { Address, AuthUser, CartItem, Order, Review, UserProfile } from '~/types'
import { newestFirst, type AppServices, type AuthService, type UserDataService } from '../contracts'

interface DemoAccount {
  uid: string
  email: string
  password: string
  displayName: string
}

interface DemoDatabase {
  accounts: DemoAccount[]
  users: Record<string, UserProfile>
  carts: Record<string, CartItem[]>
  favorites: Record<string, string[]>
  addresses: Address[]
  orders: Order[]
  reviews: Review[]
}

const DB_KEY = 'vk-demo-db'
const SESSION_KEY = 'vk-demo-session'
export const DEMO_EMAIL = 'demo@vansklon.dev'
export const DEMO_PASSWORD = 'Demo12345'

const wait = (ms = 250): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))
const newId = (prefix: string): string => `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

// Örnek kayıtlardaki ürün görselleri public/images altından sunulur
function seed(_mediaBase: string): DemoDatabase {
  const uid = 'demo-user'
  const createdAt = '2026-11-20T09:30:00.000Z'
  const address: Address = {
    id: 'adr-demo-1',
    uid,
    title: 'Ev',
    firstName: 'Deniz',
    lastName: 'Örnek',
    phone: '5320000000',
    city: 'İstanbul',
    district: 'Kadıköy',
    neighborhood: 'Moda',
    line: 'Örnek Sokak No: 1 Daire: 2',
    postalCode: '34710',
    isDefault: true
  }
  const item: CartItem = {
    key: 'kaykay-skate-old-skool-siyah-beyaz__40',
    productId: 'kaykay-skate-old-skool-siyah-beyaz',
    slug: 'kaykay-skate-old-skool-siyah-beyaz',
    name: 'SKATE OLD SKOOL AYAKKABI',
    image: '/images/kaykay/best-sellers/02-skate-old-skool-siyah-beyaz.avif',
    colorName: 'Siyah/Beyaz',
    size: '40',
    price: 5499,
    oldPrice: null,
    quantity: 1,
    maxQuantity: 5
  }
  const { uid: _ignored, ...shippingAddress } = address
  return {
    accounts: [{ uid, email: DEMO_EMAIL, password: DEMO_PASSWORD, displayName: 'Deniz Örnek' }],
    users: {
      [uid]: {
        uid,
        email: DEMO_EMAIL,
        firstName: 'Deniz',
        lastName: 'Örnek',
        phone: '5320000000',
        birthDate: '1999-05-12',
        newsletter: true,
        createdAt
      }
    },
    carts: {},
    favorites: { [uid]: ['old-skool-siyah-beyaz', 'kaykay-skate-sk8-hi-siyah-beyaz'] },
    addresses: [address],
    orders: [
      {
        id: 'VK100245',
        uid,
        email: DEMO_EMAIL,
        items: [item],
        shippingAddress,
        billingAddress: shippingAddress,
        shipping: { id: 'standart', name: 'Standart Teslimat', description: '2-4 iş günü', price: 0, eta: '2-4 iş günü' },
        payment: { method: 'card', cardHolder: 'DENIZ ORNEK', cardLast4: '1111', installments: 1 },
        subtotal: 5499,
        discount: 0,
        shippingFee: 0,
        total: 5499,
        status: 'teslim-edildi',
        createdAt
      }
    ],
    reviews: [
      {
        id: 'rev-demo-1',
        uid,
        productId: 'kaykay-skate-old-skool-siyah-beyaz',
        productName: 'SKATE OLD SKOOL AYAKKABI',
        authorName: 'Deniz Ö.',
        rating: 5,
        title: 'Her gün giyiyorum',
        comment: 'Kalıbı tam, ilk günden rahat. Tabanı kaymıyor.',
        createdAt
      }
    ]
  }
}

export function createDemoServices(mediaBase: string): AppServices {
  const listeners = new Set<(user: AuthUser | null) => void>()

  const read = (): DemoDatabase => {
    try {
      const raw = window.localStorage.getItem(DB_KEY)
      if (raw) return JSON.parse(raw) as DemoDatabase
    } catch {
      /* bozuk veri: yeniden tohumla */
    }
    const fresh = seed(mediaBase)
    window.localStorage.setItem(DB_KEY, JSON.stringify(fresh))
    return fresh
  }
  const write = (db: DemoDatabase): void => window.localStorage.setItem(DB_KEY, JSON.stringify(db))

  const currentUser = (): AuthUser | null => {
    const uid = window.localStorage.getItem(SESSION_KEY)
    const account = uid ? read().accounts.find((item) => item.uid === uid) : undefined
    return account ? { uid: account.uid, email: account.email, displayName: account.displayName } : null
  }
  const notify = (): void => {
    const user = currentUser()
    listeners.forEach((listener) => listener(user))
  }

  const auth: AuthService = {
    onChange(callback) {
      listeners.add(callback)
      setTimeout(() => callback(currentUser()), 0)
      return () => listeners.delete(callback)
    },
    async login(email, password) {
      await wait()
      const account = read().accounts.find((item) => item.email.toLowerCase() === email.toLowerCase())
      if (!account || account.password !== password) throw new Error('E-posta adresi veya parola hatalı.')
      window.localStorage.setItem(SESSION_KEY, account.uid)
      notify()
      return { uid: account.uid, email: account.email, displayName: account.displayName }
    },
    async register(input) {
      await wait()
      const db = read()
      if (db.accounts.some((item) => item.email.toLowerCase() === input.email.toLowerCase())) {
        throw new Error('Bu e-posta adresiyle zaten bir hesap var.')
      }
      const uid = newId('u-')
      const displayName = `${input.firstName} ${input.lastName}`.trim()
      db.accounts.push({ uid, email: input.email, password: input.password, displayName })
      db.users[uid] = {
        uid,
        email: input.email,
        firstName: input.firstName,
        lastName: input.lastName,
        phone: input.phone,
        birthDate: input.birthDate,
        newsletter: input.newsletter,
        smsConsent: input.smsConsent,
        createdAt: new Date().toISOString()
      }
      write(db)
      window.localStorage.setItem(SESSION_KEY, uid)
      notify()
      return { uid, email: input.email, displayName }
    },
    async logout() {
      await wait(100)
      window.localStorage.removeItem(SESSION_KEY)
      notify()
    },
    async resetPassword(email) {
      await wait()
      if (!read().accounts.some((item) => item.email.toLowerCase() === email.toLowerCase())) {
        throw new Error('Bu e-posta adresiyle kayıtlı bir hesap bulunamadı.')
      }
    },
    async changePassword(current, next) {
      await wait()
      const db = read()
      const account = db.accounts.find((item) => item.uid === window.localStorage.getItem(SESSION_KEY))
      if (!account || account.password !== current) throw new Error('Mevcut parola hatalı.')
      account.password = next
      write(db)
    },
    async deleteAccount(password) {
      await wait()
      const db = read()
      const account = db.accounts.find((item) => item.uid === window.localStorage.getItem(SESSION_KEY))
      if (!account || account.password !== password) throw new Error('Mevcut parola hatalı.')
      const { uid } = account
      db.accounts = db.accounts.filter((item) => item.uid !== uid)
      db.addresses = db.addresses.filter((item) => item.uid !== uid)
      db.reviews = db.reviews.filter((item) => item.uid !== uid)
      delete db.users[uid]
      delete db.carts[uid]
      delete db.favorites[uid]
      write(db)
      window.localStorage.removeItem(SESSION_KEY)
      notify()
    }
  }

  const data: UserDataService = {
    getProfile: async (uid) => read().users[uid] ?? null,
    async saveProfile(profile) {
      const db = read()
      db.users[profile.uid] = profile
      const account = db.accounts.find((item) => item.uid === profile.uid)
      if (account) account.displayName = `${profile.firstName} ${profile.lastName}`.trim()
      write(db)
    },
    getCart: async (uid) => read().carts[uid] ?? [],
    async saveCart(uid, items) {
      const db = read()
      db.carts[uid] = items
      write(db)
    },
    getFavorites: async (uid) => read().favorites[uid] ?? [],
    async saveFavorites(uid, ids) {
      const db = read()
      db.favorites[uid] = ids
      write(db)
    },
    listAddresses: async (uid) => read().addresses.filter((item) => item.uid === uid),
    async saveAddress(uid, input, id) {
      await wait(150)
      const db = read()
      if (input.isDefault) db.addresses.forEach((item) => item.uid === uid && (item.isDefault = false))
      const address: Address = { ...input, uid, id: id ?? newId('adr-') }
      const index = db.addresses.findIndex((item) => item.id === address.id && item.uid === uid)
      if (index >= 0) db.addresses[index] = address
      else db.addresses.push(address)
      write(db)
      return address
    },
    async deleteAddress(uid, id) {
      const db = read()
      db.addresses = db.addresses.filter((item) => !(item.id === id && item.uid === uid))
      write(db)
    },
    listOrders: async (uid) => newestFirst(read().orders.filter((item) => item.uid === uid)),
    getOrder: async (uid, id) => read().orders.find((item) => item.id === id && item.uid === uid) ?? null,
    async createOrder(input) {
      await wait(600)
      const db = read()
      const order: Order = { ...input, id: `VK${Math.floor(100000 + Math.random() * 899999)}`, status: 'alindi', createdAt: new Date().toISOString() }
      db.orders.push(order)
      write(db)
      return order
    },
    async createGuestOrder(input) {
      await wait(600)
      const db = read()
      const order: Order = { ...input, id: `VK${Math.floor(100000 + Math.random() * 899999)}`, guest: true, status: 'alindi', createdAt: new Date().toISOString() }
      db.orders.push(order)
      write(db)
      return order
    },
    listProductReviews: async (productId) => newestFirst(read().reviews.filter((item) => item.productId === productId)),
    listUserReviews: async (uid) => newestFirst(read().reviews.filter((item) => item.uid === uid)),
    async addReview(uid, authorName, input) {
      await wait(200)
      const db = read()
      const review: Review = { ...input, uid, authorName, id: newId('rev-'), createdAt: new Date().toISOString() }
      db.reviews.push(review)
      write(db)
      return review
    },
    async deleteReview(uid, id) {
      const db = read()
      db.reviews = db.reviews.filter((item) => !(item.id === id && item.uid === uid))
      write(db)
    }
  }

  return { mode: 'demo', auth, data }
}
