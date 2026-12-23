"use client"

type Props = {
  // The product name, read out by screen readers
  label: string
  quantity: number
  max: number
  onQuantityChange: (quantity: number) => void
}

export default function QuantitySelector({
  label,
  quantity,
  max,
  onQuantityChange
}: Props) {
  const buttonClass =
    "size-11 text-xl hover:bg-slate-100 disabled:text-slate-300 disabled:hover:bg-transparent"

  return (
    <div
      role="group"
      aria-label={`Quantity of ${label}`}
      className="inline-flex items-center rounded-md border border-slate-300"
    >
      <button
        type="button"
        aria-label="Decrease quantity"
        className={buttonClass}
        disabled={quantity <= 1}
        onClick={() => onQuantityChange(quantity - 1)}
      >
        −
      </button>
      <span aria-live="polite" className="min-w-8 text-center tabular-nums">
        {quantity}
      </span>
      <button
        type="button"
        aria-label="Increase quantity"
        className={buttonClass}
        disabled={quantity >= max}
        onClick={() => onQuantityChange(quantity + 1)}
      >
        +
      </button>
    </div>
  )
}
