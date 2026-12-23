import type { Metadata } from "next"
import Form from "next/form"
import Link from "next/link"
import Pagination from "@/components/Pagination"
import ProductGrid from "@/components/ProductGrid"
import { formatCategory } from "@/lib/format"
import { getCategories, getProducts } from "@/lib/product"
import { PRODUCT_SORTS } from "@/lib/validation"

export const metadata: Metadata = {
  title: "Products"
}

const PRODUCTS_PER_PAGE = 20

// Bad values in the address bar are ignored instead of showing an error.
function readPrice(value: string) {
  const price = Number(value)

  return value !== "" && Number.isFinite(price) && price >= 0
    ? price
    : undefined
}

export default async function ProductsPage({
  searchParams
}: PageProps<"/products">) {
  const params = await searchParams
  const read = (name: string) => {
    const value = params[name]

    return (Array.isArray(value) ? value[0] : value)?.trim() ?? ""
  }

  const search = read("search")
  const category = read("category")
  const minPrice = readPrice(read("minPrice"))
  const maxPrice = readPrice(read("maxPrice"))
  const sort = PRODUCT_SORTS.includes(read("sort")) ? read("sort") : ""
  const pageNumber = Number(read("page"))
  const page =
    Number.isSafeInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1

  const [categories, result] = await Promise.all([
    getCategories(),
    getProducts({
      search,
      category,
      minPrice,
      maxPrice,
      sort,
      page,
      limit: PRODUCTS_PER_PAGE
    })
  ])

  const query: Record<string, string> = {
    ...(search && { search }),
    ...(category && { category }),
    ...(minPrice !== undefined && { minPrice: String(minPrice) }),
    ...(maxPrice !== undefined && { maxPrice: String(maxPrice) }),
    ...(sort && { sort })
  }
  const hasFilters = Object.keys(query).length > 0

  const title = search
    ? `Results for “${search}”`
    : category
      ? formatCategory(category)
      : "All products"

  return (
    <div className="page">
      <h1 className="text-3xl font-bold tracking-tight break-words">{title}</h1>
      <p className="mt-1 text-slate-600">
        {result.totalProducts}{" "}
        {result.totalProducts === 1 ? "product" : "products"}
      </p>

      {/* The key resets the fields when the address changes. */}
      <Form
        key={JSON.stringify(query)}
        action="/products"
        className="mt-6 grid grid-cols-2 items-end gap-3 border-y border-slate-200 py-4 md:grid-cols-[2fr_1fr_1fr_2fr_auto_auto]"
      >
        {search && <input type="hidden" name="search" value={search} />}
        <label className="col-span-2 text-sm font-medium md:col-span-1">
          Category
          <select
            name="category"
            defaultValue={category}
            className="field mt-1"
          >
            <option value="">All categories</option>
            {categories.map(name => (
              <option key={name} value={name}>
                {formatCategory(name)}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm font-medium">
          Min price
          <input
            type="number"
            name="minPrice"
            min="0"
            step="any"
            defaultValue={minPrice}
            className="field mt-1"
          />
        </label>
        <label className="text-sm font-medium">
          Max price
          <input
            type="number"
            name="maxPrice"
            min="0"
            step="any"
            defaultValue={maxPrice}
            className="field mt-1"
          />
        </label>
        <label className="col-span-2 text-sm font-medium md:col-span-1">
          Sort by
          <select name="sort" defaultValue={sort} className="field mt-1">
            <option value="">Default</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
            <option value="rating_desc">Highest rated</option>
          </select>
        </label>
        <button className="button-primary">Apply</button>
        {hasFilters && (
          <Link href="/products" className="button-secondary">
            Clear
          </Link>
        )}
      </Form>

      <div className="mt-8">
        {result.products.length > 0 ? (
          <ProductGrid products={result.products} />
        ) : (
          <p className="py-12 text-center text-lg">
            Nothing here matches. Try a different search or{" "}
            <Link href="/products" className="font-semibold underline">
              see all products
            </Link>
            .
          </p>
        )}
      </div>

      {result.products.length > 0 && (
        <Pagination
          path="/products"
          query={query}
          page={page}
          totalPages={result.totalPages}
        />
      )}
    </div>
  )
}
