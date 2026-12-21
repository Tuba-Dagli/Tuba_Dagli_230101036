// Firebase yapılandırmasını .env dosyasına yazar.
// Kullanım: Firebase Console'daki firebaseConfig kodunu kopyala, sonra FIREBASE-AYARLA.bat dosyasına çift tıkla.
// Değerler yalnızca bu bilgisayardaki .env dosyasına yazılır; ekrana basılmaz. .env git'e girmez.
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createInterface } from 'node:readline/promises'
import { stdin } from 'node:process'

const FIELDS = {
  apiKey: 'NUXT_PUBLIC_FIREBASE_API_KEY',
  authDomain: 'NUXT_PUBLIC_FIREBASE_AUTH_DOMAIN',
  projectId: 'NUXT_PUBLIC_FIREBASE_PROJECT_ID',
  storageBucket: 'NUXT_PUBLIC_FIREBASE_STORAGE_BUCKET',
  messagingSenderId: 'NUXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID',
  appId: 'NUXT_PUBLIC_FIREBASE_APP_ID'
}

function parse(text) {
  const found = {}
  // 1) Alan adlarına göre ara (ör. apiKey: "...").
  for (const name of Object.keys(FIELDS)) {
    const match = text.match(new RegExp(`["']?${name}["']?\\s*[:=]\\s*["'\`]([^"'\`\\s]+)["'\`]`))
    if (match) found[name] = match[1]
  }
  // 2) Tarayıcı sayfayı çevirdiyse alan adları değişebilir ("projeId", "depolama kovası"…);
  //    bu yüzden değerleri biçimlerinden de tanı.
  const pick = (re) => text.match(re)?.[0]
  found.apiKey ??= pick(/AIza[0-9A-Za-z_-]{30,}/)
  found.authDomain ??= pick(/[a-z0-9-]+\.firebaseapp\.com/)
  found.storageBucket ??= pick(/[a-z0-9-]+\.(?:firebasestorage\.app|appspot\.com)/)
  found.appId ??= pick(/\d+:\d+:web:[0-9a-f]+/)
  if (!found.projectId && found.authDomain) found.projectId = found.authDomain.split('.')[0]
  if (!found.messagingSenderId && found.appId) found.messagingSenderId = found.appId.split(':')[1]
  for (const key of Object.keys(found)) if (!found[key]) delete found[key]
  return found
}

function readClipboard() {
  try {
    return execFileSync('powershell', ['-NoProfile', '-Command', 'Get-Clipboard -Raw'], { encoding: 'utf8' })
  } catch {
    return ''
  }
}

async function askPaste() {
  console.log('\nPanoda Firebase kodu bulunamadı.')
  console.log('Firebase sayfasındaki firebaseConfig kodunu kopyala, buraya sağ tıklayıp yapıştır ve Enter\'a bas.')
  console.log('("Yine de yapıştır" diye sorulursa onayla. Bitince boş satırda bir kez daha Enter.)\n')
  // for await, yapıştırılan satırların hepsini sırayla alır (question() satır kaçırabiliyordu).
  const rl = createInterface({ input: stdin, crlfDelay: Infinity })
  let text = ''
  for await (const line of rl) {
    if (!line.trim()) {
      if (Object.keys(parse(text)).length) break
      continue
    }
    text += line + '\n'
    if (Object.keys(parse(text)).length === Object.keys(FIELDS).length) break
  }
  rl.close()
  return text
}

const source = process.argv[2] ? readFileSync(process.argv[2], 'utf8') : readClipboard()
let values = parse(source)
if (Object.keys(values).length < Object.keys(FIELDS).length) values = parse(await askPaste())

const missing = Object.keys(FIELDS).filter((name) => !values[name])
if (missing.includes('apiKey') || missing.includes('projectId') || missing.includes('appId')) {
  console.error(`\nKodda şu alanlar bulunamadı: ${missing.join(', ')}. .env değiştirilmedi.`)
  process.exit(1)
}

if (existsSync('.env')) copyFileSync('.env', '.env.yedek')
let env = readFileSync('.env.example', 'utf8')
for (const [name, key] of Object.entries(FIELDS)) {
  env = env.replace(new RegExp(`^${key}=.*$`, 'm'), `${key}=${values[name] ?? ''}`)
}
writeFileSync('.env', env)

console.log(`\n.env dosyası yazıldı (proje: ${values.projectId}). Bulunan alanlar: ${Object.keys(values).length}/6.`)
if (missing.length) console.log(`Eksik (zorunlu değil): ${missing.join(', ')}`)
console.log('Eski .env dosyası .env.yedek adıyla saklandı.')
