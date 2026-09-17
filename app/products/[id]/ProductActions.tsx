'use client'

import { useState } from "react"
import QuantitySelector from "./QuantitySelector"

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

          console.log(cartItem)
        }}
       
       >
        Add to cart
       </button>
    </>
  )

}