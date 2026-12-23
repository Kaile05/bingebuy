"use client"

import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import CartNotices from "@/components/CartNotices"
import EmptyCart from "@/components/EmptyCart"
import OrderItems from "@/components/OrderItems"
import { calculateTotal } from "@/lib/format"
import { useCart } from "../providers/CartProvider"

const FIELDS = [
  { name: "name", label: "Full name", autoComplete: "name", maxLength: 100 },
  { name: "email", label: "Email", type: "email", autoComplete: "email", maxLength: 255 },
  { name: "phone", label: "Phone number", type: "tel", autoComplete: "tel", maxLength: 30 },
  { name: "address", label: "Address", autoComplete: "street-address", maxLength: 255 },
  { name: "city", label: "City", autoComplete: "address-level2", maxLength: 100 },
  { name: "postalCode", label: "Postal code", autoComplete: "postal-code", maxLength: 20 }
]

export default function CheckoutPage() {
  const router = useRouter()
  const { cart, ready, clearCart, refreshCart } = useCart()
  const [messages, setMessages] = useState<string[]>([])
  const [error, setError] = useState("")
  const [status, setStatus] = useState<"editing" | "sending" | "placed">(
    "editing"
  )

  useEffect(() => {
    // If this fails, the server still verifies prices and stock.
    refreshCart()
      .then(changes => {
        if (changes.length > 0) {
          setMessages(changes)
        }
      })
      .catch(console.error)
  }, [refreshCart])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const customer = Object.fromEntries(new FormData(event.currentTarget))

    setStatus("sending")
    setError("")
    setMessages([])

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer,
          items: cart.map(({ productId, quantity, price }) => ({
            productId,
            quantity,
            price
          }))
        })
      })
      const result = await response.json()

      if (response.ok) {
        setStatus("placed")
        clearCart()
        router.push(`/orders/${result.data.id}`)
        return
      }

      setError(result.message)
      setStatus("editing")

      // 409 means that stock or a price changed since the cart was loaded.
      if (response.status === 409) {
        setMessages(await refreshCart())
      }
    } catch {
      setError("We could not reach the store. Check your connection and try again.")
      setStatus("editing")
    }
  }

  return (
    <div className="page">
      <h1 className="text-3xl font-bold tracking-tight">Checkout</h1>
      <CartNotices messages={messages} />

      {!ready ? (
        <p className="mt-6 text-slate-600">Loading your cart…</p>
      ) : status === "placed" ? (
        <p role="status" className="mt-6 text-lg">
          Order placed. Opening your receipt…
        </p>
      ) : cart.length === 0 ? (
        <EmptyCart />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="mt-6 grid items-start gap-10 md:grid-cols-[1fr_22rem]"
        >
          <div className="grid gap-4">
            <h2 className="text-xl font-bold">Delivery details</h2>
            {FIELDS.map(({ label, ...input }) => (
              <label key={input.name} className="font-medium">
                {label}
                <input {...input} required className="field mt-1 font-normal" />
              </label>
            ))}
            <label className="font-medium">
              Delivery notes (optional)
              <textarea
                name="notes"
                rows={3}
                maxLength={500}
                className="field mt-1 font-normal"
              />
            </label>
          </div>

          <div>
            <h2 className="text-xl font-bold">Your order</h2>
            <div className="mt-3">
              <OrderItems
                items={cart.map(item => ({ ...item, id: item.productId }))}
                total={calculateTotal(cart)}
              />
            </div>
            <p className="mt-4 text-slate-600">
              Pay in cash when your order arrives.
            </p>
            <p role="alert" className="mt-4 font-medium text-red-700">
              {error}
            </p>
            <button
              disabled={status === "sending"}
              className="button-primary mt-2 w-full"
            >
              {status === "sending" ? "Placing order…" : "Place order"}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
