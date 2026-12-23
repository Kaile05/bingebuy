"use client"

import Image from "next/image"
import Link from "next/link"
import { useEffect, useState } from "react"
import CartNotices from "@/components/CartNotices"
import EmptyCart from "@/components/EmptyCart"
import QuantitySelector from "@/components/QuantitySelector"
import { calculateTotal, formatPrice } from "@/lib/format"
import { useCart } from "../providers/CartProvider"

export default function CartPage() {
  const { cart, ready, setQuantity, removeFromCart, refreshCart } = useCart()
  const [messages, setMessages] = useState<string[]>([])

  useEffect(() => {
    // If this fails, checkout still verifies prices and stock.
    refreshCart()
      .then(changes => {
        if (changes.length > 0) {
          setMessages(changes)
        }
      })
      .catch(console.error)
  }, [refreshCart])

  return (
    <div className="page">
      <h1 className="text-3xl font-bold tracking-tight">Your cart</h1>
      <CartNotices messages={messages} />

      {!ready ? (
        <p className="mt-6 text-slate-600">Loading your cart…</p>
      ) : cart.length === 0 ? (
        <EmptyCart />
      ) : (
        <div className="mt-6 grid items-start gap-10 md:grid-cols-[1fr_18rem]">
          <ul className="divide-y divide-slate-200 border-y border-slate-200">
            {cart.map(item => (
              <li key={item.productId} className="flex gap-4 py-5">
                <Image
                  src={item.image ?? "/placeholder.svg"}
                  alt=""
                  width={96}
                  height={96}
                  className="size-24 shrink-0 rounded-md bg-slate-100 object-contain p-1"
                />
                <div className="flex min-w-0 flex-1 flex-col gap-3">
                  <div className="flex justify-between gap-4">
                    <div>
                      <Link
                        href={`/products/${item.productId}`}
                        className="font-medium underline-offset-4 hover:underline"
                      >
                        {item.name}
                      </Link>
                      <p className="text-sm text-slate-600 tabular-nums">
                        {formatPrice(item.price)} each
                      </p>
                    </div>
                    <p className="font-bold tabular-nums">
                      {formatPrice(calculateTotal([item]))}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-4">
                    <QuantitySelector
                      label={item.name}
                      quantity={item.quantity}
                      max={item.stock}
                      onQuantityChange={quantity =>
                        setQuantity(item.productId, quantity)
                      }
                    />
                    <button
                      className="min-h-11 text-sm underline underline-offset-4 hover:text-red-700"
                      aria-label={`Remove ${item.name}`}
                      onClick={() => removeFromCart(item.productId)}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div>
            <p className="flex justify-between text-xl font-bold">
              <span>Total</span>
              <span className="tabular-nums">
                {formatPrice(calculateTotal(cart))}
              </span>
            </p>
            <Link href="/checkout" className="button-primary mt-4 w-full">
              Checkout
            </Link>
            <Link href="/products" className="button-secondary mt-3 w-full">
              Keep shopping
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
