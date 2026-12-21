import type { Gender } from './product'

export interface Category {
  slug: string
  name: string
  parentSlug: string | null
  gender: Gender
  description: string
  image: string
  order: number
}

export interface CategoryDetail extends Category {
  children: Category[]
  breadcrumb: Array<Pick<Category, 'slug' | 'name'>>
}
