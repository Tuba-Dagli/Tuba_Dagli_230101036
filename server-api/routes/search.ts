// GET /api/search (filtre + sıralama + sayfalama), /api/search/suggestions
import { Router } from 'express'
import type { ApiResponse, ProductListResponse, SearchSuggestion } from '../../types'
import { listProducts, parseProductQuery, searchSuggestions } from '../lib/catalog'
import { badRequest } from '../lib/errors'
import { originOf, queryOf } from '../lib/http'

export const searchRouter = Router()

searchRouter.get('/', (req, res) => {
  const query = parseProductQuery(queryOf(req))
  const body: ProductListResponse = listProducts(query, originOf(req))
  res.json(body)
})

searchRouter.get('/suggestions', (req, res) => {
  const q = queryOf(req).q
  if (typeof q !== 'string') throw badRequest('"q" parametresi zorunludur.')
  const body: ApiResponse<SearchSuggestion[]> = { data: searchSuggestions(q, originOf(req)) }
  res.json(body)
})
