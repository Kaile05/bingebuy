import Image from "next/image"
import { SingleProductResponse } from "@/types/product"
import ProductActions from "./ProductActions"

type Props = {
  params: Promise<{
    id: string
  }>
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params
  const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/products/${id}`)
  const data: SingleProductResponse = await response.json()
  const product = data.data

  return (
    <main className="grid md:grid-cols-2 justify-center max-h-min md:p-5">
      <section className="bg-gray-200">
        <Image 
          src = {product.image ?? "/placeholder.png"}
          alt = {product.name}
          width = {300}
          height = {300}
          className ="w-full"
        
        />
      </section>

      <section className="bg-slate-50 p-5">
        <h1 className="text-3xl font-bold mt-2 md:text-5xl">{product.name}</h1>
        <h2 className="text-2xl font-semibold mt-2 md:text-4xl">₱{product.price}</h2>
        <h2 className="text-2xl mt-2 md:text-3xl">{product.category}</h2>
        <h2 className="text-2xl mt-2">{product.rating}⭐</h2>
        <h2 className="text-slate-600 mt-2 md:2xl">{product.stock} left</h2>
        <p className="md:text-2xl mt-2">{product.description}</p>
        <ProductActions 
          productId = {product.id}
          name = {product.name}
          price = {product.price}
          image = {product.image}
          stock = {product.stock}
        />
      </section>
    </main>
  )
}