"use client"

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore
} from "react"
import type { ProductResponse } from "@/types/product"

export type CartItem = {
  productId: number
  name: string
  price: number
  image: string | null
  stock: number
  quantity: number
}

type CartContextType = {
  cart: CartItem[]
  // False until the saved cart has been read from the browser
  ready: boolean
  addToCart: (item: CartItem) => void
  setQuantity: (productId: number, quantity: number) => void
  removeFromCart: (productId: number) => void
  clearCart: () => void
  // Gets current prices and stock, and returns a message for each change
  refreshCart: () => Promise<string[]>
}

const CartContext = createContext<CartContextType | null>(null)

const STORAGE_KEY = "bingebuy-cart"
const EMPTY_CART: CartItem[] = []

// The cart lives in localStorage, so it survives a page reload and stays the
// same across tabs. If storage is blocked, it lasts until the page reloads.
let currentCart: CartItem[] | null = null
const listeners = new Set<() => void>()

function isCartItem(item: unknown): item is CartItem {
  const value = item as CartItem | null

  return (
    typeof value === "object" &&
    value !== null &&
    Number.isInteger(value.productId) &&
    Number.isInteger(value.quantity) &&
    value.quantity > 0 &&
    typeof value.price === "number" &&
    typeof value.stock === "number" &&
    typeof value.name === "string"
  )
}

function readCart(): CartItem[] {
  try {
    const saved: unknown = JSON.parse(
      localStorage.getItem(STORAGE_KEY) ?? "[]"
    )

    return Array.isArray(saved) ? saved.filter(isCartItem) : EMPTY_CART
  } catch {
    return EMPTY_CART
  }
}

function getCart() {
  currentCart ??= readCart()

  return currentCart
}

// The server cannot see the saved cart.
function getServerCart() {
  return null
}

function saveCart(cart: CartItem[]) {
  currentCart = cart

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart))
  } catch {
    // Storage is full or blocked. The cart still works in this tab.
  }

  listeners.forEach(listener => listener())
}

function subscribe(listener: () => void) {
  function handleStorage(event: StorageEvent) {
    if (event.key === STORAGE_KEY || event.key === null) {
      currentCart = null
      listener()
    }
  }

  listeners.add(listener)
  window.addEventListener("storage", handleStorage)

  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", handleStorage)
  }
}

function addToCart(item: CartItem) {
  const cart = getCart()
  const existingItem = cart.find(
    cartItem => cartItem.productId === item.productId
  )
  const quantity = Math.min(
    (existingItem?.quantity ?? 0) + item.quantity,
    item.stock
  )

  saveCart(
    existingItem
      ? cart.map(cartItem =>
          cartItem === existingItem ? { ...item, quantity } : cartItem
        )
      : [...cart, { ...item, quantity }]
  )
}

function setQuantity(productId: number, quantity: number) {
  saveCart(
    getCart().map(item =>
      item.productId === productId
        ? { ...item, quantity: Math.max(1, Math.min(quantity, item.stock)) }
        : item
    )
  )
}

function removeFromCart(productId: number) {
  saveCart(getCart().filter(item => item.productId !== productId))
}

function clearCart() {
  saveCart(EMPTY_CART)
}

async function refreshCart() {
  // The products API returns at most 100 products at a time.
  const ids = getCart().slice(0, 100).map(item => item.productId)

  if (ids.length === 0) {
    return []
  }

  const response = await fetch(
    `/api/products?limit=100&ids=${ids.join(",")}`,
    { cache: "no-store" }
  )

  if (!response.ok) {
    throw new Error("Could not refresh the cart")
  }

  const { data }: ProductResponse = await response.json()
  const products = new Map(
    data.products.map(product => [product.id, product])
  )
  const messages: string[] = []

  const updatedCart = getCart().flatMap(item => {
    if (!ids.includes(item.productId)) {
      return [item]
    }

    const product = products.get(item.productId)

    if (!product || product.stock < 1) {
      messages.push(`${item.name} is sold out and was removed.`)
      return []
    }

    if (product.price !== item.price) {
      messages.push(`The price of ${product.name} has changed.`)
    }

    if (product.stock < item.quantity) {
      messages.push(
        `Only ${product.stock} of ${product.name} left, so we lowered the quantity.`
      )
    }

    return [{
      productId: item.productId,
      name: product.name,
      price: product.price,
      image: product.image,
      stock: product.stock,
      quantity: Math.min(item.quantity, product.stock)
    }]
  })

  saveCart(updatedCart)

  return messages
}

export default function CartProvider({
  children
}: {
  children: React.ReactNode
}) {
  const savedCart = useSyncExternalStore(
    subscribe,
    getCart,
    getServerCart
  )

  const value = useMemo(
    () => ({
      cart: savedCart ?? EMPTY_CART,
      ready: savedCart !== null,
      addToCart,
      setQuantity,
      removeFromCart,
      clearCart,
      refreshCart
    }),
    [savedCart]
  )

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const cartContext = useContext(CartContext)

  if (!cartContext) {
    throw new Error("useCart must be used inside CartProvider")
  }

  return cartContext
}
