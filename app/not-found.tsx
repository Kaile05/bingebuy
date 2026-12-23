import Link from "next/link"

export default function NotFound() {
  return (
    <div className="page">
      <h1 className="text-3xl font-bold tracking-tight">
        We could not find that page
      </h1>
      <p className="mt-3 text-lg">
        The link may be wrong, or the product may no longer be sold.
      </p>
      <Link href="/products" className="button-primary mt-6">
        Browse products
      </Link>
    </div>
  )
}
