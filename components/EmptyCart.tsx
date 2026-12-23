import Link from "next/link"

export default function EmptyCart() {
  return (
    <div className="mt-6">
      <p className="text-lg">Your cart is empty.</p>
      <Link href="/products" className="button-primary mt-6">
        Browse products
      </Link>
    </div>
  )
}
