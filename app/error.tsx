"use client"

import { useEffect } from "react"

export default function ErrorPage({
  error,
  retry
}: {
  error: Error & { digest?: string }
  retry: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <div className="page">
      <h1 className="text-3xl font-bold tracking-tight">
        This page did not load
      </h1>
      <p className="mt-3 text-lg">
        Something went wrong on our side. Your cart is safe.
      </p>
      <button className="button-primary mt-6" onClick={() => retry()}>
        Try again
      </button>
    </div>
  )
}
