"use client"

import { createContext, useState } from "react"

type CartItem = {
  productId: number
  name: string
  price: number
  image: string | null
  quantity: number
}

type CartContextType = {
  cart: CartItem[]
  addToCart: (item: CartItem) => void
}

export const CartContext = createContext<CartContextType | null>(null)


export default function CartProvider ({
  children
}: {
  children: React.ReactNode
}) {
  const [cart, setCart] = useState<CartItem[]>([])
  
  function addToCart(item: CartItem) {
    setCart([...cart, item])
  }

  return (
    <CartContext.Provider value = {{ cart, addToCart }}>
      {children}
    </CartContext.Provider>
  )
}