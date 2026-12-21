// Express uygulaması: CORS, rotalar, 404 ve merkezi hata yönetimi
import cors from 'cors'
import express, { type NextFunction, type Request, type Response } from 'express'
import type { ApiErrorBody } from '../types'
import { HttpError, notFound } from './lib/errors'
import { productsRouter } from './routes/products'
import { brandsRouter, categoriesRouter, collectionsRouter } from './routes/taxonomy'
import { bannersRouter, campaignsRouter } from './routes/marketing'
import { searchRouter } from './routes/search'
import { shopsRouter } from './routes/shops'
import { contentRouter } from './routes/content'
import { mediaRouter } from './routes/media'

export function createApp(): express.Express {
  const app = express()
  const origins = (process.env.CORS_ORIGIN ?? 'http://localhost:3000,http://127.0.0.1:3000').split(',').map((item) => item.trim())

  app.disable('x-powered-by')
  app.use(cors({ origin: origins }))
  app.use(express.json())

  app.use('/api/products', productsRouter)
  app.use('/api/categories', categoriesRouter)
  app.use('/api/brands', brandsRouter)
  app.use('/api/collections', collectionsRouter)
  app.use('/api/campaigns', campaignsRouter)
  app.use('/api/banners', bannersRouter)
  app.use('/api/search', searchRouter)
  app.use('/api/shops', shopsRouter)
  app.use('/api', contentRouter)
  app.use('/media', mediaRouter)

  // Tanımsız uçlar için tutarlı 404 gövdesi
  app.use((_req: Request, res: Response) => {
    const error = notFound('İstenen uç')
    res.status(error.status).json(error.toBody())
  })

  // Merkezi hata yöneticisi (4 parametre Express için zorunludur)
  app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (err instanceof HttpError) {
      res.status(err.status).json(err.toBody())
      return
    }
    console.error('[api] beklenmeyen hata:', err)
    const body: ApiErrorBody = { error: { code: 'INTERNAL_ERROR', message: 'Sunucuda beklenmeyen bir hata oluştu.', status: 500 } }
    res.status(500).json(body)
  })

  return app
}
