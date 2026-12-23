import Link from "next/link"

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 text-sm text-slate-600">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 md:px-6">
        <p>BingeBuy. All orders are cash on delivery.</p>
        <Link href="/products" className="underline-offset-4 hover:underline">
          All products
        </Link>
      </div>
    </footer>
  )
}
