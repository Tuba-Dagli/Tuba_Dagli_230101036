// Firebase istemci eklentisi (yalnızca tarayıcıda çalışır).
// .env'de Firebase yapılandırması varsa Firebase Auth + Firestore servislerini, yoksa demo (localStorage)
// servislerini sağlar. Firebase SDK'sı dinamik içe aktarılır: demo modunda hiç indirilmez,
// Firebase modunda da ana paketi büyütmez. Kullanım: useServices()
import type { AppServices } from '~/services/contracts'

export default defineNuxtPlugin(async () => {
  const config = useRuntimeConfig().public
  const firebaseConfig = {
    apiKey: config.firebaseApiKey,
    authDomain: config.firebaseAuthDomain,
    projectId: config.firebaseProjectId,
    storageBucket: config.firebaseStorageBucket,
    messagingSenderId: config.firebaseMessagingSenderId,
    appId: config.firebaseAppId
  }

  let services: AppServices
  if (firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId) {
    const [{ getApps, initializeApp }, { getAuth }, { getFirestore }, { createFirebaseServices }] = await Promise.all([
      import('firebase/app'),
      import('firebase/auth'),
      import('firebase/firestore'),
      import('~/services/firebase')
    ])
    const app = getApps()[0] ?? initializeApp(firebaseConfig)
    services = createFirebaseServices(getAuth(app), getFirestore(app))
  } else {
    const { createDemoServices } = await import('~/services/local')
    console.debug('[firebase] .env içinde Firebase yapılandırması yok — demo modu (veriler tarayıcıda saklanır).')
    services = createDemoServices(config.mediaPath)
  }

  return { provide: { services } }
})
