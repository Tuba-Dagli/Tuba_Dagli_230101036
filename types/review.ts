export interface Review {
  id: string
  uid: string
  productId: string
  productName: string
  authorName: string
  rating: number
  title: string
  comment: string
  createdAt: string
}

export type ReviewInput = Pick<Review, 'productId' | 'productName' | 'rating' | 'title' | 'comment'>
