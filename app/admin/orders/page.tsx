import Link from "next/link"
import { redirect } from "next/navigation"
import OrderItems from "@/components/OrderItems"
import Pagination from "@/components/Pagination"
import { isAdmin } from "@/lib/admin"
import { formatDate } from "@/lib/format"
import { getOrders } from "@/lib/order"
import { ORDER_STATUSES } from "@/types/order"
import { signOut } from "../actions"
import StatusForm from "./StatusForm"

const ORDERS_PER_PAGE = 20

export default async function AdminOrdersPage({
  searchParams
}: PageProps<"/admin/orders">) {
  if (!(await isAdmin())) {
    redirect("/admin/login")
  }

  const params = await searchParams
  const status = ORDER_STATUSES.find(name => name === params.status)
  const pageNumber = Number(params.page)
  const page =
    Number.isSafeInteger(pageNumber) && pageNumber > 0 ? pageNumber : 1
  const { orders, totalPages } = await getOrders({
    status,
    page,
    limit: ORDERS_PER_PAGE
  })

  return (
    <div className="page">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold tracking-tight">Orders</h1>
        <form action={signOut}>
          <button className="button-secondary">Sign out</button>
        </form>
      </div>

      <nav
        aria-label="Order status"
        className="mt-6 flex flex-wrap gap-x-6 border-b border-slate-200"
      >
        {[undefined, ...ORDER_STATUSES].map(name => (
          <Link
            key={name ?? "all"}
            href={name ? `/admin/orders?status=${name}` : "/admin/orders"}
            aria-current={name === status ? "page" : undefined}
            className="-mb-px border-b-2 border-transparent py-2 capitalize hover:border-slate-400 aria-[current=page]:border-slate-950 aria-[current=page]:font-semibold"
          >
            {name ?? "all"}
          </Link>
        ))}
      </nav>

      {orders.length === 0 && <p className="mt-8 text-lg">No orders here.</p>}

      <ul className="divide-y divide-slate-300">
        {orders.map(order => (
          <li key={order.id} className="grid gap-6 py-8 md:grid-cols-[1fr_1fr_13rem]">
            <div className="min-w-0 break-words">
              <h2 className="text-lg font-bold">
                <Link
                  href={`/orders/${order.public_id}`}
                  className="underline-offset-4 hover:underline"
                >
                  Order #{order.id}
                </Link>
              </h2>
              <p className="text-sm text-slate-600">
                {formatDate(order.created_at)}
              </p>
              <address className="mt-3 not-italic">
                {order.customer_name}<br />
                {order.address}<br />
                {order.city} {order.postal_code}<br />
                <a href={`tel:${order.phone}`} className="underline">{order.phone}</a><br />
                <a href={`mailto:${order.email}`} className="underline">{order.email}</a>
              </address>
              {order.notes && <p className="mt-3">Notes: {order.notes}</p>}
            </div>
            <div>
              <OrderItems items={order.items} total={order.total} />
            </div>
            {/* The key resets the menu after the status is saved. */}
            <StatusForm key={order.status} id={order.id} status={order.status} />
          </li>
        ))}
      </ul>

      <Pagination
        path="/admin/orders"
        query={status ? { status } : {}}
        page={page}
        totalPages={totalPages}
      />
    </div>
  )
}
