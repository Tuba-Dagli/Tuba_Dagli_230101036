// GET /api/campaigns, /api/campaigns/:slug, /api/banners
import { Router } from 'express'
import type { ApiResponse, Banner, Campaign } from '../../types'
import { mediaPath } from '../lib/catalog'
import { db } from '../lib/db'
import { badRequest, notFound } from '../lib/errors'
import { originOf, queryOf } from '../lib/http'

export const campaignsRouter = Router()
export const bannersRouter = Router()

campaignsRouter.get('/', (req, res) => {
  const body: ApiResponse<Campaign[]> = {
    data: db.campaigns.map((campaign) => ({ ...campaign, banner: mediaPath(campaign.banner, originOf(req)) }))
  }
  res.json(body)
})

campaignsRouter.get('/:slug', (req, res) => {
  const campaign = db.campaigns.find((item) => item.slug === req.params.slug)
  if (!campaign) throw notFound('Kampanya')
  const body: ApiResponse<Campaign> = { data: { ...campaign, banner: mediaPath(campaign.banner, originOf(req)) } }
  res.json(body)
})

const PLACEMENTS: Banner['placement'][] = ['home-hero', 'home-promo', 'announcement']

bannersRouter.get('/', (req, res) => {
  const placement = queryOf(req).placement
  if (placement !== undefined && !PLACEMENTS.includes(placement as Banner['placement'])) {
    throw badRequest(`"placement" şu değerlerden biri olmalıdır: ${PLACEMENTS.join(', ')}.`)
  }
  const body: ApiResponse<Banner[]> = {
    data: db.banners
      .filter((banner) => (placement ? banner.placement === placement : true))
      .map((banner) => ({ ...banner, image: mediaPath(banner.image, originOf(req)) }))
  }
  res.json(body)
})
