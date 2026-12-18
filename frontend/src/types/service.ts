export interface Category {
  id: number
  name: string
}

export interface Service {
  id: number
  name: string
  description?: string | null
  price: number
  durationMin: number
  categoryId: number
  categoryName: string
}
