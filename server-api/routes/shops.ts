// GET /api/shops (?city=&q=&type=), /api/shops/:slug
import { Router } from 'express'
import type { ApiResponse, Shop } from '../../types'
import { normalize } from '../lib/catalog'
import { db } from '../lib/db'
import { notFound } from '../lib/errors'
import { queryOf } from '../lib/http'

export const shopsRouter = Router()

shopsRouter.get('/', (req, res) => {
  const { city, q, type } = queryOf(req)
  const words = typeof q === 'string' ? normalize(q).split(/\s+/).filter(Boolean) : []
  const data = db.shops.filter((shop) => {
    if (typeof city === 'string' && city && normalize(shop.city) !== normalize(city)) return false
    if (typeof type === 'string' && type && shop.type !== type) return false
    const haystack = normalize(`${shop.name} ${shop.city} ${shop.district} ${shop.address}`)
    return words.every((word) => haystack.includes(word))
  })
  const body: ApiResponse<Shop[]> = { data }
  res.json(body)
})

shopsRouter.get('/:slug', (req, res) => {
  const shop = db.shops.find((item) => item.slug === req.params.slug)
  if (!shop) throw notFound('Mağaza')
  const body: ApiResponse<Shop> = { data: shop }
  res.json(body)
})
