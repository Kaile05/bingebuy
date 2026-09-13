import Image from "next/image"
import Link from "next/link"
import { ProductResponse } from "@/types/product"

export default async function Home() {
  
  const response = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/products`)
  const data: ProductResponse = await response.json()
  console.log(data)
  return (
    <main className="py-10 px-10">
      <section className="grid grid-cols-2 gap-3 md:grid-cols-5">
      {data.data.products.map(product => (
        <Link
          key={product.id}
          href={`/products/${product.id}`}
        
        >
          <div 
            className="rounded bg-slate-50 border transition border-gray-400 hover:ring hover:ring-slate-800"
          >
            
            <Image
              src = {product.image ?? "/placeholder.png"}
              alt = {product.name}
              width = {300}
              height= {300}
              className="w-full"
            />
            <div className="py-2 px-2">
              <h1 className="font-semibold truncate mt-3">{product.name}</h1>
              <h2 className="font-semibold">{product.price}</h2>
              <h2>{product.rating} ⭐</h2>
              <p className="text-slate-600">{product.stock} stocks</p>
            </div>
          </div>
        </Link>
      ))}
      </section>
    </main>
  );
}
