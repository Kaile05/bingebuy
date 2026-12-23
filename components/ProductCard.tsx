import Image from "next/image"
import Link from "next/link"
import { formatPrice } from "@/lib/format"
import type { DatabaseProduct } from "@/types/product"

export default function ProductCard({ product }: { product: DatabaseProduct }) {
  return (
    <Link
      href={`/products/${product.id}`}
      className="group flex flex-col"
    >
      <div className="overflow-hidden rounded-lg bg-slate-100">
        <Image
          src={product.image ?? "/placeholder.svg"}
          alt=""
          width={300}
          height={300}
          className="aspect-square w-full object-contain p-3 transition-transform duration-200 motion-safe:group-hover:scale-105"
        />
      </div>
      <h3 className="mt-3 line-clamp-2 font-medium underline-offset-4 group-hover:underline">
        {product.name}
      </h3>
      <p className="mt-1 text-lg font-bold tabular-nums">
        {formatPrice(product.price)}
      </p>
      <p className="mt-0.5 text-sm text-slate-600">
        {product.rating !== null && <>★ {product.rating.toFixed(1)}</>}
        {product.stock < 1 && (
          <span className="ml-2 font-medium text-red-700">Sold out</span>
        )}
      </p>
    </Link>
  )
}
