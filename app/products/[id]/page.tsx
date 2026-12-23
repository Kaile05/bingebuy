import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { cache } from "react"
import { formatCategory, formatPrice } from "@/lib/format"
import { getProductById } from "@/lib/product"
import { validateProductId } from "@/lib/validation"
import ProductActions from "./ProductActions"

// cache() lets the page and its metadata share one database read.
const loadProduct = cache(async (id: string) => {
  const productId = validateProductId(id)
  const product = productId === null ? null : await getProductById(productId)

  if (product === null) {
    notFound()
  }

  return product
})

export async function generateMetadata({
  params
}: PageProps<"/products/[id]">): Promise<Metadata> {
  const product = await loadProduct((await params).id)

  return {
    title: product.name,
    description: product.description
  }
}

export default async function ProductPage({
  params
}: PageProps<"/products/[id]">) {
  const product = await loadProduct((await params).id)

  return (
    <div className="page grid items-start gap-8 md:grid-cols-2 md:gap-12">
      <div className="rounded-lg bg-slate-100">
        <Image
          src={product.image ?? "/placeholder.svg"}
          alt={product.name}
          width={600}
          height={600}
          preload
          className="aspect-square w-full object-contain p-6"
        />
      </div>

      <div>
        {product.category && (
          <Link
            href={`/products?category=${encodeURIComponent(product.category)}`}
            className="text-slate-600 underline underline-offset-4 hover:text-slate-900"
          >
            {formatCategory(product.category)}
          </Link>
        )}
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-balance md:text-4xl">
          {product.name}
        </h1>
        <p className="mt-2 text-slate-600">
          {product.brand}
          {product.brand && product.rating !== null && ", "}
          {product.rating !== null && (
            <>rated {product.rating.toFixed(1)} out of 5</>
          )}
        </p>
        <p className="mt-4 text-3xl font-bold tabular-nums">
          {formatPrice(product.price)}
        </p>
        <p className="mt-4 max-w-prose leading-relaxed">
          {product.description}
        </p>
        <ProductActions
          productId={product.id}
          name={product.name}
          price={product.price}
          image={product.image}
          stock={product.stock}
        />
      </div>
    </div>
  )
}
