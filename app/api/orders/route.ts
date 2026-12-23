import { handleError } from "@/lib/error"
import { createOrder, OrderError } from "@/lib/order"
import { validateOrderData } from "@/lib/orderValidation"
import { errorResponse, successResponse } from "@/lib/response"

export async function POST(request: Request) {
  let body: unknown

  try {
    body = await request.json()
  } catch {
    return errorResponse("Invalid request", 400)
  }

  const { order, error } = validateOrderData(body)

  if (!order) {
    return errorResponse(error, 400)
  }

  try {
    const id = await createOrder(order)

    return successResponse("Order placed successfully!", { id }, 201)
  } catch (error) {
    if (error instanceof OrderError) {
      return errorResponse(error.message, 409)
    }

    return handleError(error, "Failed to place order")
  }
}
