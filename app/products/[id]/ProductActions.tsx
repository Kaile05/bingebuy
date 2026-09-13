'use client'

import { useState } from "react"
import QuantitySelector from "./QuantitySelector"

type Props = {
  stock: number
}

export default function ProductActions({stock}: Props) {
  const [quantity, setQuantity] = useState(1)

  return (
    <>
      <QuantitySelector
        stock={stock}
        onQuantityChange={(newQuantity) => {
          setQuantity(newQuantity)
        }}
       />
    </>
  )

}