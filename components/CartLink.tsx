"use client"

import Link from "next/link"
import { useCart } from "@/app/providers/CartProvider"

export default function CartLink() {
  const { cart } = useCart()
  const count = cart.reduce((sum, item) => sum + item.quantity, 0)

  return (
    <Link
      href="/cart"
      className="flex items-center gap-2 py-2 hover:text-yellow-400"
    >
      Cart
      {count > 0 && (
        <span className="min-w-6 rounded-full bg-yellow-400 px-1.5 text-center text-sm leading-6 font-bold text-slate-950 tabular-nums">
          {count}
          <span className="sr-only"> items</span>
        </span>
      )}
    </Link>
  )
}
