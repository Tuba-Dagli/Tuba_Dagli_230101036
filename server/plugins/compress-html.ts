// Sunucuda üretilen HTML'i gzip ile sıkıştırır (JS/CSS için nuxt.config.ts > compressPublicAssets)
import { gzipSync } from 'node:zlib'

export default defineNitroPlugin((nitroApp) => {
  if (import.meta.dev || import.meta.prerender) return
  nitroApp.hooks.hook('render:response', (response, { event }) => {
    // Hata sayfasının HTML'ini Nitro metin olarak okuyup yeniden gönderir; sıkıştırılırsa boş görünür
    if (event.path.startsWith('/__nuxt_error')) return
    if (typeof response.body !== 'string' || !getRequestHeader(event, 'accept-encoding')?.includes('gzip')) return
    response.body = gzipSync(response.body)
    response.headers = { ...response.headers, 'content-encoding': 'gzip', vary: 'Accept-Encoding' }
  })
})
