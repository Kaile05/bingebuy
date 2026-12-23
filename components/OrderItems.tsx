import { formatPrice } from "@/lib/format"

type Props = {
  items: { id: number, name: string, price: number, quantity: number }[]
  total: number
}

export default function OrderItems({ items, total }: Props) {
  return (
    <>
      <ul className="divide-y divide-slate-200">
        {items.map(item => (
          <li key={item.id} className="flex justify-between gap-4 py-2">
            <span>
              {item.name}{" "}
              <span className="whitespace-nowrap text-slate-600">
                × {item.quantity}
              </span>
            </span>
            <span className="tabular-nums">
              {formatPrice(item.price * item.quantity)}
            </span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between gap-4 border-t border-slate-900 pt-3 text-lg font-bold">
        <span>Total</span>
        <span className="tabular-nums">{formatPrice(total)}</span>
      </p>
    </>
  )
}
