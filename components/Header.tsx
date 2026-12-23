import Form from "next/form"
import Link from "next/link"
import CartLink from "./CartLink"

export default function Header() {
  return (
    <header className="bg-slate-950 text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-4 py-3 md:px-6">
        <Link href="/" className="text-xl font-bold tracking-tight">
          Binge<span className="text-yellow-400">Buy</span>
        </Link>

        <Form
          action="/products"
          role="search"
          className="order-last flex w-full md:order-none md:w-auto md:flex-1"
        >
          <input
            type="search"
            name="search"
            aria-label="Search products"
            placeholder="Search products"
            className="min-h-11 min-w-0 flex-1 rounded-l-md bg-white px-3 text-base text-slate-900 placeholder:text-slate-500"
          />
          <button className="min-h-11 rounded-r-md bg-yellow-400 px-4 font-semibold text-slate-950 transition-colors hover:bg-yellow-300">
            Search
          </button>
        </Form>

        <nav className="ml-auto flex items-center gap-5 font-medium">
          <Link href="/products" className="py-2 hover:text-yellow-400">
            Shop
          </Link>
          <CartLink />
        </nav>
      </div>
    </header>
  )
}
