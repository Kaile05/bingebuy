import { createHash, createHmac, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"

const COOKIE_NAME = "bingebuy_admin"
const SESSION_SECONDS = 60 * 60 * 12

function safeEqual(a: string, b: string) {
  const hashA = createHash("sha256").update(a).digest()
  const hashB = createHash("sha256").update(b).digest()

  return timingSafeEqual(hashA, hashB)
}

function sign(expiresAt: string, password: string) {
  return createHmac("sha256", password).update(expiresAt).digest("hex")
}

export function isAdminPassword(value: string) {
  const password = process.env.ADMIN_PASSWORD

  // With no password set, nobody is an admin.
  return Boolean(password) && safeEqual(value, password as string)
}

export async function startAdminSession() {
  const password = process.env.ADMIN_PASSWORD

  if (!password) {
    throw new Error("ADMIN_PASSWORD is not set")
  }

  const expiresAt = String(Date.now() + SESSION_SECONDS * 1000)
  const cookieStore = await cookies()

  cookieStore.set(COOKIE_NAME, `${expiresAt}.${sign(expiresAt, password)}`, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    maxAge: SESSION_SECONDS,
    path: "/"
  })
}

export async function endAdminSession() {
  const cookieStore = await cookies()
  cookieStore.delete(COOKIE_NAME)
}

export async function isAdmin() {
  const password = process.env.ADMIN_PASSWORD
  const cookieStore = await cookies()
  const [expiresAt, signature] =
    cookieStore.get(COOKIE_NAME)?.value.split(".") ?? []

  if (!password || !expiresAt || !signature) {
    return false
  }

  return (
    safeEqual(signature, sign(expiresAt, password)) &&
    Number(expiresAt) > Date.now()
  )
}

// API clients can send "Authorization: Bearer <ADMIN_PASSWORD>" instead of
// signing in through /admin.
export async function isAdminRequest(request: Request) {
  const header = request.headers.get("authorization")

  if (header?.startsWith("Bearer ")) {
    return isAdminPassword(header.slice("Bearer ".length))
  }

  return isAdmin()
}
