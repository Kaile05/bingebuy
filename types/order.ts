export const ORDER_STATUSES = [
  "pending",
  "shipped",
  "delivered",
  "cancelled"
] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export type OrderCustomer = {
  name: string
  email: string
  phone: string
  address: string
  city: string
  postalCode: string
  notes: string | null
}

export type OrderItemInput = {
  productId: number
  quantity: number
  // The price the customer saw. The order is refused if it has changed.
  price: number
}

export type CreateOrderInput = {
  customer: OrderCustomer
  items: OrderItemInput[]
}

export type DatabaseOrder = {
  id: number
  public_id: string
  customer_name: string
  email: string
  phone: string
  address: string
  city: string
  postal_code: string
  notes: string | null
  status: OrderStatus
  total: number
  created_at: Date
}

export type DatabaseOrderItem = {
  id: number
  order_id: number
  product_id: number
  name: string
  price: number
  quantity: number
}

export type OrderWithItems = DatabaseOrder & {
  items: DatabaseOrderItem[]
}
