// GET /api/categories, /api/categories/:slug, /api/brands, /api/brands/:slug, /api/collections, /api/collections/:slug
import { Router } from 'express'
import type { ApiResponse, Brand, Category, CategoryDetail, Collection, CollectionSummary } from '../../types'
import { getCategoryDetail, mediaPath } from '../lib/catalog'
import { db } from '../lib/db'
import { notFound } from '../lib/errors'
import { originOf, queryOf } from '../lib/http'

export const categoriesRouter = Router()
export const brandsRouter = Router()
export const collectionsRouter = Router()

const summary = ({ productIds, ...rest }: Collection): CollectionSummary => ({ ...rest, productCount: productIds.length })

categoriesRouter.get('/', (req, res) => {
  const parent = queryOf(req).parent
  const list = db.categories
    .filter((category) => (typeof parent === 'string' ? category.parentSlug === (parent === 'root' ? null : parent) : true))
    .sort((a, b) => a.order - b.order)
    .map((category) => ({ ...category, image: mediaPath(category.image, originOf(req)) }))
  const body: ApiResponse<Category[]> = { data: list }
  res.json(body)
})

categoriesRouter.get('/:slug', (req, res) => {
  const detail = getCategoryDetail(req.params.slug)
  if (!detail) throw notFound('Kategori')
  const body: ApiResponse<CategoryDetail> = { data: { ...detail, image: mediaPath(detail.image, originOf(req)) } }
  res.json(body)
})

brandsRouter.get('/', (req, res) => {
  const body: ApiResponse<Brand[]> = {
    data: db.brands.map((brand) => ({ ...brand, heroImage: mediaPath(brand.heroImage, originOf(req)) }))
  }
  res.json(body)
})

brandsRouter.get('/:slug', (req, res) => {
  const brand = db.brands.find((item) => item.slug === req.params.slug)
  if (!brand) throw notFound('Seri')
  const body: ApiResponse<Brand> = { data: { ...brand, heroImage: mediaPath(brand.heroImage, originOf(req)) } }
  res.json(body)
})

// Liste sayfaları (veri dosyalarından aktarılan menü sayfaları); ürünleri /api/products?collection=<slug> ile gelir
collectionsRouter.get('/', (_req, res) => {
  const body: ApiResponse<CollectionSummary[]> = { data: db.collections.map(summary) }
  res.json(body)
})

collectionsRouter.get('/:slug', (req, res) => {
  const collection = db.collections.find((item) => item.slug === req.params.slug)
  if (!collection) throw notFound('Liste sayfası')
  const body: ApiResponse<CollectionSummary> = { data: summary(collection) }
  res.json(body)
})
