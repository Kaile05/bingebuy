"use client"

import { useContext } from "react"
import { CartContext } from "../providers/CartProvider"

export default function CartPage() {

  const cartContext = useContext(CartContext)

  if (!cartContext) {
    throw new Error("CartPage must be used inside CartProvider")
  }

  const { cart } = cartContext
  console.log("CartPage cart:", cart)

  return (
    <main>
      <h1>My Cart</h1>

      {cart.length === 0 ? (
        <p>Your cart is empty</p>
      ) : (
        cart.map((item)=> (
          <div key = {item.productId}>
            <h2>{item.name}</h2>
            <p>{item.price}</p>
            <p>Quantity: {item.quantity}</p>
          </div>
        ))
      )}
    </main>
  )
}