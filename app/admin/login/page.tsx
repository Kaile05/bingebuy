"use client"

import { useActionState } from "react"
import { signIn } from "../actions"

export default function LoginPage() {
  const [error, formAction, pending] = useActionState(signIn, "")

  return (
    <div className="page max-w-md">
      <h1 className="text-3xl font-bold tracking-tight">Admin sign in</h1>
      <form action={formAction} className="mt-6 grid gap-4">
        <label className="font-medium">
          Password
          <input
            type="password"
            name="password"
            required
            autoComplete="current-password"
            className="field mt-1"
          />
        </label>
        <p role="alert" className="font-medium text-red-700">{error}</p>
        <button disabled={pending} className="button-primary">
          Sign in
        </button>
      </form>
    </div>
  )
}
