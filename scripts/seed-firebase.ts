// Firebase'e örnek test kullanıcısı, adres, sipariş, yorum ve favori ekler.
// Çalıştırma: .env dosyasını doldurduktan sonra `npm run seed:firebase`
import { initializeApp } from 'firebase/app'
import { createUserWithEmailAndPassword, getAuth, signInWithEmailAndPassword, updateProfile } from 'firebase/auth'
import { addDoc, collection, doc, getFirestore, setDoc } from 'firebase/firestore'
import { readFileSync } from 'node:fs'

try {
  process.loadEnvFile('.env')
} catch {
  console.error('.env bulunamadı. Önce .env.example dosyasını .env olarak kopyalayıp doldurun.')
  process.exit(1)
}

const env = (key: string): string => {
  const value = process.env[key]
  if (!value) {
    console.error(`${key} .env içinde tanımlı değil.`)
    process.exit(1)
  }
  return value
}

const app = initializeApp({
  apiKey: env('NUXT_PUBLIC_FIREBASE_API_KEY'),
  authDomain: env('NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN'),
  projectId: env('NUXT_PUBLIC_FIREBASE_PROJECT_ID'),
  appId: env('NUXT_PUBLIC_FIREBASE_APP_ID')
})
const auth = getAuth(app)
const db = getFirestore(app)
const email = process.env.SEED_USER_EMAIL ?? 'test@vansklon.dev'
const password = process.env.SEED_USER_PASSWORD ?? 'Test12345'
// Örnek siparişteki ürünün bilgileri katalog verisinden okunur (fotoğraf adresi ve renk güncel kalsın diye)
const SAMPLE_ID = 'kaykay-skate-old-skool-siyah-beyaz'
const sample = (JSON.parse(readFileSync('server-api/data/products.json', 'utf-8')) as Array<{ id: string; slug: string; name: string; price: number; images: string[]; color: { name: string } }>).find(
  (product) => product.id === SAMPLE_ID
)
if (!sample) {
  console.error(`server-api/data/products.json içinde ${SAMPLE_ID} ürünü bulunamadı.`)
  process.exit(1)
}

async function main(): Promise<void> {
  let credential
  try {
    credential = await createUserWithEmailAndPassword(auth, email, password)
    console.log('Test kullanıcısı oluşturuldu:', email)
  } catch {
    credential = await signInWithEmailAndPassword(auth, email, password)
    console.log('Test kullanıcısı zaten vardı, giriş yapıldı:', email)
  }
  const uid = credential.user.uid
  await updateProfile(credential.user, { displayName: 'Test Kullanıcı' })
  const now = new Date().toISOString()

  await setDoc(doc(db, 'users', uid), {
    uid, email, firstName: 'Test', lastName: 'Kullanıcı', phone: '5320000000', birthDate: '', newsletter: false, createdAt: now
  })
  const address = {
    uid, title: 'Ev', firstName: 'Test', lastName: 'Kullanıcı', phone: '5320000000', city: 'İstanbul', district: 'Kadıköy',
    neighborhood: 'Moda', line: 'Örnek Sokak No: 1', postalCode: '34710', isDefault: true
  }
  const addressRef = await addDoc(collection(db, 'addresses'), address)
  const { uid: _owner, ...addressBody } = address
  const item = {
    key: `${SAMPLE_ID}__40`, productId: SAMPLE_ID, slug: sample.slug, name: sample.name, image: sample.images[0],
    colorName: sample.color.name, size: '40', price: sample.price, oldPrice: null, quantity: 1, maxQuantity: 5
  }
  await addDoc(collection(db, 'orders'), {
    uid, email, items: [item],
    shippingAddress: { ...addressBody, id: addressRef.id }, billingAddress: { ...addressBody, id: addressRef.id },
    shipping: { id: 'standart', name: 'Standart Teslimat', description: '2-4 iş günü', price: 0, eta: '2-4 iş günü' },
    payment: { method: 'card', cardHolder: 'TEST KULLANICI', cardLast4: '1111', installments: 1 },
    subtotal: sample.price, discount: 0, shippingFee: 0, total: sample.price, status: 'teslim-edildi', createdAt: now
  })
  await addDoc(collection(db, 'reviews'), {
    uid, productId: SAMPLE_ID, productName: sample.name, authorName: 'Test K.', rating: 5,
    title: 'Çok rahat', comment: 'Örnek yorum: kalıbı tam, tabanı kaymıyor.', createdAt: now
  })
  await setDoc(doc(db, 'favorites', uid), { uid, productIds: ['old-skool-siyah-beyaz', 'kaykay-skate-sk8-hi-siyah-beyaz'] })
  console.log('Örnek adres, sipariş, yorum ve favoriler eklendi.')
  process.exit(0)
}

main().catch((error: unknown) => {
  console.error('Tohumlama başarısız:', error)
  process.exit(1)
})
