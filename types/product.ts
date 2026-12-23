export type DatabaseProduct = {
  id: number
  name: string
  description: string | null
  price: number
  category: string | null
  brand: string | null
  stock: number
  image: string | null
  rating: number | null
}

export type CreateProductInput = {
  name: string
  price: number
}

export type UpdateProductInput = {
  name?: string
  price?: number
}

export type ProductResponse = {
    success: boolean,
    message: string,
    data: {
      products: DatabaseProduct[],
      pagination: {
        limit: number,
        page: number,
        totalPages: number,
        totalProducts: number
      }
    }
  }
