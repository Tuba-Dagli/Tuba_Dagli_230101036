// Express API giriş noktası: `npm run api` → http://localhost:3001/api
import { createApp } from './app'

try {
  process.loadEnvFile('.env')
} catch {
  // .env yoksa varsayılan değerlerle devam edilir
}

const port = Number(process.env.API_PORT ?? 3001)

createApp().listen(port, () => {
  console.log(`[api] Vans Klon katalog API'si hazır: http://localhost:${port}/api`)
})
