// Firebase Authentication + Cloud Firestore uygulaması.
// Koleksiyonlar: users/{uid}, carts/{uid}, favorites/{uid}, addresses/{id}, orders/{id}, guestOrders/{id}, reviews/{id}
// Güvenlik kuralları: firestore.rules (kullanıcı yalnızca kendi verisine erişir).
import {
  EmailAuthProvider,
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  reauthenticateWithCredential,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  updateProfile,
  type Auth,
  type User
} from 'firebase/auth'
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  where,
  type Firestore
} from 'firebase/firestore'
import type { Address, AuthUser, CartItem, Order, Review, UserProfile } from '~/types'
import { newestFirst, type AppServices, type AuthService, type UserDataService } from '../contracts'
import { firebaseErrorMessage } from './errors'

const toAuthUser = (user: User): AuthUser => ({
  uid: user.uid,
  email: user.email ?? '',
  displayName: user.displayName ?? ''
})

async function guard<T>(task: () => Promise<T>): Promise<T> {
  try {
    return await task()
  } catch (error) {
    throw new Error(firebaseErrorMessage(error))
  }
}

/** Hassas işlemlerden önce mevcut parolayı doğrular */
async function reauthenticate(auth: Auth, password: string): Promise<User> {
  const user = auth.currentUser
  if (!user?.email) throw new Error('Bu işlem için yeniden giriş yapmalısın.')
  try {
    await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password))
  } catch (error) {
    const code = typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : ''
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') throw new Error('Mevcut parola hatalı.')
    throw error
  }
  return user
}

/** Üyelik iptalinde kullanıcıya ait belgeler silinir; siparişler güvenlik kuralı gereği silinemez */
async function deleteUserData(db: Firestore, uid: string): Promise<void> {
  for (const name of ['addresses', 'reviews']) {
    const snapshot = await getDocs(query(collection(db, name), where('uid', '==', uid)))
    await Promise.all(snapshot.docs.map((item) => deleteDoc(item.ref)))
  }
  await Promise.all(['carts', 'favorites', 'users'].map((name) => deleteDoc(doc(db, name, uid))))
}

function createAuthService(auth: Auth, db: Firestore): AuthService {
  return {
    onChange: (callback) => onAuthStateChanged(auth, (user) => callback(user ? toAuthUser(user) : null)),
    login: (email, password) => guard(async () => toAuthUser((await signInWithEmailAndPassword(auth, email, password)).user)),
    register: (input) =>
      guard(async () => {
        const credential = await createUserWithEmailAndPassword(auth, input.email, input.password)
        const displayName = `${input.firstName} ${input.lastName}`.trim()
        await updateProfile(credential.user, { displayName })
        const profile: UserProfile = {
          uid: credential.user.uid,
          email: input.email,
          firstName: input.firstName,
          lastName: input.lastName,
          phone: input.phone,
          birthDate: input.birthDate,
          newsletter: input.newsletter,
          smsConsent: input.smsConsent,
          createdAt: new Date().toISOString()
        }
        await setDoc(doc(db, 'users', credential.user.uid), profile)
        return { ...toAuthUser(credential.user), displayName }
      }),
    logout: () => guard(() => signOut(auth)),
    resetPassword: (email) => guard(() => sendPasswordResetEmail(auth, email)),
    changePassword: (current, next) => guard(async () => updatePassword(await reauthenticate(auth, current), next)),
    deleteAccount: (password) =>
      guard(async () => {
        const user = await reauthenticate(auth, password)
        await deleteUserData(db, user.uid)
        await deleteUser(user)
      })
  }
}

function createDataService(db: Firestore): UserDataService {
  const ownedBy = async <T>(name: string, uid: string): Promise<T[]> => {
    const snapshot = await getDocs(query(collection(db, name), where('uid', '==', uid)))
    return snapshot.docs.map((item) => ({ ...(item.data() as T), id: item.id }))
  }

  return {
    getProfile: (uid) =>
      guard(async () => {
        const snapshot = await getDoc(doc(db, 'users', uid))
        return snapshot.exists() ? (snapshot.data() as UserProfile) : null
      }),
    saveProfile: (profile) => guard(() => setDoc(doc(db, 'users', profile.uid), profile, { merge: true })),

    getCart: (uid) =>
      guard(async () => {
        const snapshot = await getDoc(doc(db, 'carts', uid))
        return snapshot.exists() ? ((snapshot.data() as { items: CartItem[] }).items ?? []) : []
      }),
    saveCart: (uid, items) => guard(() => setDoc(doc(db, 'carts', uid), { uid, items, updatedAt: new Date().toISOString() })),

    getFavorites: (uid) =>
      guard(async () => {
        const snapshot = await getDoc(doc(db, 'favorites', uid))
        return snapshot.exists() ? ((snapshot.data() as { productIds: string[] }).productIds ?? []) : []
      }),
    saveFavorites: (uid, ids) => guard(() => setDoc(doc(db, 'favorites', uid), { uid, productIds: ids })),

    listAddresses: (uid) => guard(() => ownedBy<Address>('addresses', uid)),
    saveAddress: (uid, input, id) =>
      guard(async () => {
        if (input.isDefault) {
          const current = await ownedBy<Address>('addresses', uid)
          await Promise.all(
            current
              .filter((item) => item.isDefault && item.id !== id)
              .map((item) => setDoc(doc(db, 'addresses', item.id), { isDefault: false }, { merge: true }))
          )
        }
        if (id) {
          await setDoc(doc(db, 'addresses', id), { ...input, uid })
          return { ...input, uid, id }
        }
        const created = await addDoc(collection(db, 'addresses'), { ...input, uid })
        return { ...input, uid, id: created.id }
      }),
    deleteAddress: (_uid, id) => guard(() => deleteDoc(doc(db, 'addresses', id))),

    listOrders: (uid) => guard(async () => newestFirst(await ownedBy<Order>('orders', uid))),
    getOrder: (uid, id) =>
      guard(async () => {
        const snapshot = await getDoc(doc(db, 'orders', id))
        if (!snapshot.exists()) return null
        const order = { ...(snapshot.data() as Order), id: snapshot.id }
        return order.uid === uid ? order : null
      }),
    createOrder: (input) =>
      guard(async () => {
        const order: Omit<Order, 'id'> = { ...input, status: 'alindi', createdAt: new Date().toISOString() }
        const created = await addDoc(collection(db, 'orders'), order)
        return { ...order, id: created.id }
      }),
    createGuestOrder: (input) =>
      guard(async () => {
        const order: Omit<Order, 'id'> = { ...input, guest: true, status: 'alindi', createdAt: new Date().toISOString() }
        const created = await addDoc(collection(db, 'guestOrders'), order)
        return { ...order, id: created.id }
      }),

    listProductReviews: (productId) =>
      guard(async () => {
        const snapshot = await getDocs(query(collection(db, 'reviews'), where('productId', '==', productId)))
        return newestFirst(snapshot.docs.map((item) => ({ ...(item.data() as Review), id: item.id })))
      }),
    listUserReviews: (uid) => guard(async () => newestFirst(await ownedBy<Review>('reviews', uid))),
    addReview: (uid, authorName, input) =>
      guard(async () => {
        const review: Omit<Review, 'id'> = { ...input, uid, authorName, createdAt: new Date().toISOString() }
        const created = await addDoc(collection(db, 'reviews'), review)
        return { ...review, id: created.id }
      }),
    deleteReview: (_uid, id) => guard(() => deleteDoc(doc(db, 'reviews', id)))
  }
}

export function createFirebaseServices(auth: Auth, db: Firestore): AppServices {
  return { mode: 'firebase', auth: createAuthService(auth, db), data: createDataService(db) }
}
