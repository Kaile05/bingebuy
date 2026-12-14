"use client"

import { createContext, useEffect, useState } from "react"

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

   useEffect(() => {
    console.log("CartProvider mounted")

    return () => {
      console.log("CartProvider unmounted")
    }
  }, [])

  useEffect(() => {
    console.log("Cart updated:", cart)
  }, [cart])
  
  function addToCart(item: CartItem) {
    console.log("Incoming product:", item)
    setCart(prevCart => {
      console.log("Previous cart:", prevCart)

      const existingItem = prevCart.find(
        cartItem => cartItem.productId === item.productId
      )
      console.log("Existing item:", existingItem)

      if (existingItem) {
        return prevCart.map(cartItem =>
          cartItem.productId === item.productId
           ? {
              ...cartItem,
              quantity: cartItem.quantity + item.quantity
            }
          : cartItem
        )
      }

      return [...prevCart, item]

    })  
  }

  return (
    <CartContext.Provider value = {{ cart, addToCart }}>
      {children}
    </CartContext.Provider>
  )
}