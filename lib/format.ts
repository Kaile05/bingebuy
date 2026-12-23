const pesoFormatter = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP"
})

export function formatPrice(price: number) {
  return pesoFormatter.format(price)
}

// Totals are added up in centavos to avoid rounding errors such as
// 0.1 + 0.2 = 0.30000000000000004.
export function calculateTotal(
  items: { price: number, quantity: number }[]
) {
  const centavos = items.reduce(
    (sum, item) => sum + Math.round(item.price * 100) * item.quantity,
    0
  )

  return centavos / 100
}

// "mens-shirts" becomes "Mens shirts"
export function formatCategory(category: string) {
  const words = category.replaceAll("-", " ")

  return words.charAt(0).toUpperCase() + words.slice(1)
}

export function formatDate(date: Date) {
  return date.toLocaleString("en-PH", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Manila"
  })
}
