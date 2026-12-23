import type { CreateOrderInput, OrderItemInput } from "@/types/order"

export const MAX_ORDER_LINES = 100

type ValidationResult =
  | { order: CreateOrderInput, error?: undefined }
  | { order?: undefined, error: string }

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

// The limits match the column sizes in db/schema.sql.
const CUSTOMER_FIELDS = {
  name: { label: "Full name", max: 100 },
  email: { label: "Email", max: 255 },
  phone: { label: "Phone number", max: 30 },
  address: { label: "Address", max: 255 },
  city: { label: "City", max: 100 },
  postalCode: { label: "Postal code", max: 20 }
}

export function validateOrderData(data: unknown): ValidationResult {
  if (!isObject(data) || !isObject(data.customer)) {
    return { error: "Invalid order data" }
  }

  const input = data.customer
  const customer: Record<string, string> = {}

  for (const [field, { label, max }] of Object.entries(CUSTOMER_FIELDS)) {
    const value = input[field]

    if (typeof value !== "string" || value.trim() === "") {
      return { error: `${label} is required` }
    }

    if (value.trim().length > max) {
      return { error: `${label} must be ${max} characters or fewer` }
    }

    customer[field] = value.trim()
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
    return { error: "Enter a valid email address" }
  }

  if (
    !/^[+\d][\d\s()-]*$/.test(customer.phone) ||
    customer.phone.replace(/\D/g, "").length < 7
  ) {
    return { error: "Enter a valid phone number" }
  }

  const notes = typeof input.notes === "string" ? input.notes.trim() : ""

  if (notes.length > 500) {
    return { error: "Delivery notes must be 500 characters or fewer" }
  }

  if (!Array.isArray(data.items) || data.items.length === 0) {
    return { error: "Your cart is empty" }
  }

  if (data.items.length > MAX_ORDER_LINES) {
    return { error: `An order can have up to ${MAX_ORDER_LINES} products` }
  }

  const items: OrderItemInput[] = []
  const seen = new Set<number>()

  for (const item of data.items as unknown[]) {
    if (
      !isObject(item) ||
      !Number.isSafeInteger(item.productId) ||
      (item.productId as number) < 1 ||
      !Number.isSafeInteger(item.quantity) ||
      (item.quantity as number) < 1 ||
      typeof item.price !== "number" ||
      seen.has(item.productId as number)
    ) {
      return { error: "Invalid cart items" }
    }

    seen.add(item.productId as number)
    items.push({
      productId: item.productId as number,
      quantity: item.quantity as number,
      price: item.price
    })
  }

  return {
    order: {
      customer: {
        name: customer.name,
        email: customer.email,
        phone: customer.phone,
        address: customer.address,
        city: customer.city,
        postalCode: customer.postalCode,
        notes: notes || null
      },
      items
    }
  }
}
