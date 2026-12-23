import Link from "next/link"

type Props = {
  path: string
  // The filters to keep when moving between pages
  query: Record<string, string>
  page: number
  totalPages: number
}

export default function Pagination({ path, query, page, totalPages }: Props) {
  if (totalPages <= 1) {
    return null
  }

  const href = (target: number) =>
    `${path}?${new URLSearchParams({ ...query, page: String(target) })}`

  return (
    <nav
      aria-label="Pages"
      className="mt-12 flex items-center justify-center gap-4"
    >
      {page > 1 && (
        <Link href={href(page - 1)} className="button-secondary">
          Previous
        </Link>
      )}
      <p className="tabular-nums">Page {page} of {totalPages}</p>
      {page < totalPages && (
        <Link href={href(page + 1)} className="button-secondary">
          Next
        </Link>
      )}
    </nav>
  )
}
