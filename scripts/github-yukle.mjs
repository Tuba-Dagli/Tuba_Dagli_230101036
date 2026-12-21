// GitHub'a yükleme yardımcısı: kaydedilmemiş değişiklikleri commit'ler, uzak depoyu ekler ve gönderir.
// Önce GitHub'da BOŞ bir depo oluştur (README eklemeden). Kullanım: 4-GITHUB-YUKLE.bat
import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { createInterface } from 'node:readline/promises'
import { stdin, stdout } from 'node:process'

const AI_TRAILER = 'Co-authored-by: Claude <noreply@anthropic.com>'

const git = (args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
const gitOk = (args) => {
  try {
    execFileSync('git', args, { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

async function main() {
  try {
    git(['--version'])
  } catch {
    console.error('[HATA] Git bulunamadı. https://git-scm.com/download/win adresinden kurup tekrar dene.')
    process.exitCode = 1
    return
  }
  if (!existsSync('.git') || !gitOk(['rev-parse', '--verify', 'HEAD'])) {
    console.error('[HATA] Henüz git geçmişi yok. Önce 3-GIT-GECMISI-OLUSTUR.bat dosyasını çalıştır.')
    process.exitCode = 1
    return
  }

  const rl = createInterface({ input: stdin, output: stdout })

  // Son değişiklikler varsa önce kaydet
  if (git(['status', '--porcelain'])) {
    console.log('\nKaydedilmemiş değişiklikler var:')
    console.log(git(['status', '--short']))
    const message = (await rl.question('\nBu değişiklikler için kısa bir commit mesajı yaz (boş bırakırsan "chore: son düzenlemeler"): ')).trim()
    git(['add', '-A'])
    git(['commit', '-q', '-m', message || 'chore: son düzenlemeler', '-m', AI_TRAILER])
  }

  let remote = ''
  try {
    remote = git(['remote', 'get-url', 'origin'])
  } catch {}

  if (remote) {
    console.log(`\nUzak depo zaten tanımlı: ${remote}`)
  } else {
    console.log('\nGitHub\'da oluşturduğun BOŞ deponun adresini yapıştır.')
    console.log('Örnek: https://github.com/kullanici-adin/vans-nuxt.git')
    let url = ''
    while (!/^(https:\/\/(github|gitlab)\.com\/[\w.-]+\/[\w.-]+?(\.git)?|git@(github|gitlab)\.com:[\w.-]+\/[\w.-]+?(\.git)?)$/.test(url)) {
      url = (await rl.question('Depo adresi: ')).trim()
    }
    git(['remote', 'add', 'origin', url])
    remote = url
  }
  rl.close()

  console.log(`\n${git(['rev-list', '--count', 'HEAD'])} commit gönderiliyor: ${remote}`)
  console.log('GitHub giriş penceresi açılırsa hesabınla giriş yap.\n')
  try {
    execFileSync('git', ['push', '-u', 'origin', 'main'], { stdio: 'inherit' })
    console.log('\nTamamlandı. Depo özel (private) ise öğretim üyesini Settings > Collaborators bölümünden ekle.')
  } catch {
    console.error('\n[HATA] Gönderilemedi. Depo adresini, internet bağlantını ve GitHub girişini kontrol et.')
    console.error('Depo boş değilse (README ile oluşturulduysa) GitHub\'da yeni ve boş bir depo açıp tekrar dene.')
    process.exitCode = 1
  }
}

main().catch((error) => {
  console.error('[HATA]', error instanceof Error ? error.message : error)
  process.exitCode = 1
})
