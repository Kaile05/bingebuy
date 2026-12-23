"use client"

import Link from "next/link"
import { useState } from "react"
import { useCart } from "@/app/providers/CartProvider"
import QuantitySelector from "@/components/QuantitySelector"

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
  const [added, setAdded] = useState(false)
  const { cart, addToCart } = useCart()

  const inCart =
    cart.find(item => item.productId === productId)?.quantity ?? 0
  const available = stock - inCart

  if (stock < 1) {
    return <p className="mt-6 text-lg font-semibold text-red-700">Sold out</p>
  }

  return (
    <div className="mt-6">
      <p className={stock <= 5 ? "font-medium text-red-700" : "text-slate-600"}>
        {stock <= 5 ? `Only ${stock} left` : `${stock} in stock`}
      </p>

      {available > 0 ? (
        <div className="mt-3 flex flex-wrap gap-3">
          <QuantitySelector
            label={name}
            quantity={quantity}
            max={available}
            onQuantityChange={setQuantity}
          />
          <button
            className="button-primary flex-1"
            onClick={() => {
              addToCart({ productId, name, price, image, stock, quantity })
              setQuantity(1)
              setAdded(true)
            }}
          >
            Add to cart
          </button>
        </div>
      ) : (
        <p className="mt-3">All available stock is already in your cart.</p>
      )}

      <p role="status" className="mt-4 min-h-6">
        {added && inCart > 0 && (
          <>
            Added. You have {inCart} in your cart.{" "}
            <Link href="/cart" className="font-semibold underline">
              View cart
            </Link>
          </>
        )}
      </p>
    </div>
  )
}
