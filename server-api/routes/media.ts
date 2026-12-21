// GET /media/products/:id/:view.svg, /media/scenes/:key.svg
// Ürün ve sahne görselleri Unsplash Lisansı ile kullanılan fotoğraflardır (server-api/data/photos.json).
// Bu eski adresler, önceden kaydedilmiş sipariş ve sepetlerdeki görseller çalışmaya devam etsin diye
// ilgili fotoğrafa yönlendirir; fotoğrafı olmayan bir anahtar için kodla çizilen yer tutucu döner.
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { Router } from 'express'
import { findProduct } from '../lib/catalog'
import { notFound } from '../lib/errors'
import { productSvg, sceneSvg } from '../lib/svg'

export const mediaRouter = Router()

const photos = JSON.parse(readFileSync(fileURLToPath(new URL('../data/photos.json', import.meta.url)), 'utf-8')) as {
  scenes: Record<string, string>
}

mediaRouter.get('/products/:id/:view.svg', (req, res) => {
  const product = findProduct(req.params.id)
  const view = Number(req.params.view)
  if (!product || !Number.isInteger(view) || view < 1 || view > 4) throw notFound('Görsel')
  const image = product.images[view - 1] ?? product.images[0]
  if (image?.startsWith('https://')) return res.redirect(302, image)
  res.type('image/svg+xml').set('Cache-Control', 'public, max-age=86400').send(productSvg(product, view))
})

mediaRouter.get('/scenes/:key.svg', (req, res) => {
  if (!/^[a-z0-9-]{3,60}$/.test(req.params.key)) throw notFound('Görsel')
  const photoId = photos.scenes[req.params.key]?.split('#')[0]
  if (photoId) return res.redirect(302, `https://images.unsplash.com/${photoId}?auto=format&fit=crop&w=1600&q=75`)
  res.type('image/svg+xml').set('Cache-Control', 'public, max-age=86400').send(sceneSvg(req.params.key))
})
