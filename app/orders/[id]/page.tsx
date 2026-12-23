import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import OrderItems from "@/components/OrderItems"
import { formatDate } from "@/lib/format"
import { getOrderByPublicId } from "@/lib/order"
import type { OrderStatus } from "@/types/order"

export const metadata: Metadata = {
  title: "Your order",
  // The page shows a home address, so keep it out of search engines and out of
  // the addresses sent to other sites.
  robots: { index: false },
  referrer: "no-referrer"
}

const HEADINGS: Record<OrderStatus, string> = {
  pending: "Thanks, we have your order",
  shipped: "Your order is on its way",
  delivered: "Your order was delivered",
  cancelled: "This order was cancelled"
}

export default async function OrderPage({ params }: PageProps<"/orders/[id]">) {
  const { id } = await params
  const order = await getOrderByPublicId(id)

  if (order === null) {
    notFound()
  }

  return (
    <div className="page max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tight">
        {HEADINGS[order.status]}
      </h1>
      <p className="mt-2 text-slate-600">
        Order #{order.id}, placed {formatDate(order.created_at)}
      </p>
      {order.status === "pending" && (
        <p className="mt-4">
          Have the cash ready when it arrives. Save this page&apos;s address to
          check on your order later.
        </p>
      )}

      <section className="mt-8">
        <h2 className="text-xl font-bold">Items</h2>
        <div className="mt-3">
          <OrderItems items={order.items} total={order.total} />
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-xl font-bold">Delivering to</h2>
        <address className="mt-3 not-italic break-words">
          {order.customer_name}<br />
          {order.address}<br />
          {order.city} {order.postal_code}<br />
          {order.phone}
        </address>
        {order.notes && <p className="mt-3 break-words">Notes: {order.notes}</p>}
      </section>

      <Link href="/products" className="button-primary mt-10">
        Keep shopping
      </Link>
    </div>
  )
}
