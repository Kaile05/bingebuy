import Link from "next/link"
import { connection } from "next/server"
import ProductGrid from "@/components/ProductGrid"
import { formatCategory } from "@/lib/format"
import { getCategories, getTopRatedProducts } from "@/lib/product"

export default async function Home() {
  // Read the database on each visit, not once at build time.
  await connection()

  const [categories, products] = await Promise.all([
    getCategories(),
    getTopRatedProducts(8)
  ])

  return (
    <>
      <section className="bg-yellow-400 text-slate-950">
        <div className="mx-auto max-w-6xl px-4 py-14 md:px-6 md:py-20">
          <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-balance md:text-6xl">
            Just one more thing for the cart.
          </h1>
          <p className="mt-4 max-w-xl text-lg">
            Beauty, tech, fashion and groceries in one order. Pay in cash when
            it arrives.
          </p>
          <Link
            href="/products"
            className="mt-8 inline-flex min-h-12 items-center rounded-md bg-slate-950 px-6 font-semibold text-white transition-colors hover:bg-slate-800"
          >
            Shop all products
          </Link>
        </div>
      </section>

      <div className="page">
        <section>
          <h2 className="text-2xl font-bold tracking-tight">Top rated</h2>
          <div className="mt-6">
            <ProductGrid products={products} />
          </div>
        </section>

        <section className="mt-16">
          <h2 className="text-2xl font-bold tracking-tight">
            Shop by category
          </h2>
          <ul className="mt-6 flex flex-wrap gap-2">
            {categories.map(category => (
              <li key={category}>
                <Link
                  href={`/products?category=${encodeURIComponent(category)}`}
                  className="button-secondary"
                >
                  {formatCategory(category)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  )
}
