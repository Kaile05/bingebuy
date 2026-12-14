"use client"

import { useContext, useState } from "react"
import QuantitySelector from "./QuantitySelector"
import { CartContext } from "@/app/providers/CartProvider"
import Link from "next/link"

type Props = {
  productId: number
  name: string
  price: number
  image: string | null
  stock: number
}

export default function ProductActions({
  productId,
  name,
  price,
  image,
  stock
}: Props) {

  const [quantity, setQuantity] = useState(1)
  const cartContext = useContext(CartContext)

  if (!cartContext){
    throw new Error("ProductActions must be used inside CartProvider")
  }

  return (
    <>
      <QuantitySelector
        stock={stock}
        onQuantityChange={(newQuantity) => {
          setQuantity(newQuantity)
        }}
       />

       <button
        onClick={() => {

          const cartItem = {
            productId,
            name,
            price,
            image,
            quantity
          }

          cartContext.addToCart(cartItem)
          console.log("Added to cart:", cartItem)
        }}
       >
        Add to cart
       </button>

       <Link href="/cart">
        go to Cart
       </Link>
    </>
  )
}