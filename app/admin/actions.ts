"use server"

import { refresh } from "next/cache"
import { redirect } from "next/navigation"
import {
  endAdminSession,
  isAdmin,
  isAdminPassword,
  startAdminSession
} from "@/lib/admin"
import { updateOrderStatus } from "@/lib/order"
import { ORDER_STATUSES } from "@/types/order"

export async function signIn(_previousError: string, formData: FormData) {
  if (!process.env.ADMIN_PASSWORD) {
    return "Set ADMIN_PASSWORD in .env.local, then restart the server."
  }

  if (!isAdminPassword(String(formData.get("password")))) {
    return "That password is not right."
  }

  await startAdminSession()
  redirect("/admin/orders")
}

export async function signOut() {
  await endAdminSession()
  redirect("/admin/login")
}

export async function changeOrderStatus(formData: FormData) {
  // Actions can be called directly, so the page's own check is not enough.
  if (!(await isAdmin())) {
    redirect("/admin/login")
  }

  const id = Number(formData.get("id"))
  const status = ORDER_STATUSES.find(name => name === formData.get("status"))

  if (Number.isSafeInteger(id) && status) {
    await updateOrderStatus(id, status)
  }

  refresh()
}
