  "use client"

  import { useState } from "react"

  type Props = {
    stock: number
    onQuantityChange: (quantity: number) => void
  }

  export default function QuantitySelector({
    stock,
    onQuantityChange
  }: Props) {
    const [quantity, setQuantity] = useState(1)

    return (
      <div>
        <button
          disabled={quantity <= 1}
          onClick={() => {
            const newQuantity = quantity - 1

            setQuantity(newQuantity)
            onQuantityChange(newQuantity)
          }}
        >
          -
        </button>

        <span> {quantity} </span>

        <button
          disabled={quantity >= stock}
          onClick={() => {
            const newQuantity = quantity + 1

            setQuantity(newQuantity)
            onQuantityChange(newQuantity)
          }} 
        >
          +
        </button>
      </div>
    )
  }