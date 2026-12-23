import type { DatabaseProduct } from "@/types/product"
import ProductCard from "./ProductCard"

export default function ProductGrid({
  products
}: {
  products: DatabaseProduct[]
}) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-x-6">
      {products.map(product => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
