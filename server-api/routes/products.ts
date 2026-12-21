// GET /api/products, /api/products/:id, /api/products/:id/variants, /api/products/:id/similar
import { Router } from 'express'
import type { ApiResponse, Product, ProductListResponse } from '../../types'
import { findProduct, getSimilar, getVariants, listProducts, parseProductQuery, withMedia } from '../lib/catalog'
import { badRequest, notFound } from '../lib/errors'
import { originOf, queryOf } from '../lib/http'

export const productsRouter = Router()

/** Filtre (category, brand, gender, type, color, size, minPrice, maxPrice, onSale, isNew, bestSeller, tag, q),
 *  sıralama (sort) ve sayfalama (page, limit) destekler. */
productsRouter.get('/', (req, res) => {
  const body: ProductListResponse = listProducts(parseProductQuery(queryOf(req)), originOf(req))
  res.json(body)
})

productsRouter.get('/:id', (req, res) => {
  const product = findProduct(req.params.id)
  if (!product) throw notFound('Ürün')
  const body: ApiResponse<Product> = { data: withMedia(product, originOf(req)) }
  res.json(body)
})

productsRouter.get('/:id/variants', (req, res) => {
  const product = findProduct(req.params.id)
  if (!product) throw notFound('Ürün')
  const body: ApiResponse<Product[]> = { data: getVariants(product).map((item) => withMedia(item, originOf(req))) }
  res.json(body)
})

productsRouter.get('/:id/similar', (req, res) => {
  const product = findProduct(req.params.id)
  if (!product) throw notFound('Ürün')
  const rawLimit = Number(queryOf(req).limit ?? 8)
  if (!Number.isInteger(rawLimit) || rawLimit < 1 || rawLimit > 24) throw badRequest('"limit" 1 ile 24 arasında olmalıdır.')
  const body: ApiResponse<Product[]> = { data: getSimilar(product, rawLimit).map((item) => withMedia(item, originOf(req))) }
  res.json(body)
})
