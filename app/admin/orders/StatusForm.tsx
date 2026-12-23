"use client"

import { useState } from "react"
import { useFormStatus } from "react-dom"
import { ORDER_STATUSES, type OrderStatus } from "@/types/order"
import { changeOrderStatus } from "../actions"

function SaveButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus()

  return (
    <button disabled={disabled || pending} className="button-primary">
      {pending ? "Saving…" : "Save status"}
    </button>
  )
}

export default function StatusForm({
  id,
  status
}: {
  id: number
  status: OrderStatus
}) {
  const [selected, setSelected] = useState(status)

  if (status === "cancelled") {
    return <p className="font-semibold">Cancelled</p>
  }

  return (
    <form action={changeOrderStatus} className="grid content-start gap-3">
      <input type="hidden" name="id" value={id} />
      <label className="text-sm font-medium">
        Status
        <select
          name="status"
          value={selected}
          onChange={event => setSelected(event.target.value as OrderStatus)}
          className="field mt-1 capitalize"
        >
          {ORDER_STATUSES.map(name => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
      </label>
      {selected === "cancelled" && (
        <p className="text-sm">
          Cancelling returns the items to stock and cannot be undone.
        </p>
      )}
      <SaveButton disabled={selected === status} />
    </form>
  )
}
