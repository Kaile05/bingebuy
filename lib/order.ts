import { randomUUID } from "node:crypto"
import type { PoolConnection, ResultSetHeader, RowDataPacket } from "mysql2/promise"
import type {
  CreateOrderInput,
  DatabaseOrder,
  DatabaseOrderItem,
  OrderStatus,
  OrderWithItems
} from "@/types/order"
import type { DatabaseProduct } from "@/types/product"
import { db } from "./db"
import { calculateTotal } from "./format"

// A problem the customer can fix, such as a product that just sold out.
export class OrderError extends Error {}

async function withTransaction<T>(
  work: (connection: PoolConnection) => Promise<T>
) {
  const connection = await db.getConnection()

  try {
    await connection.beginTransaction()
    const result = await work(connection)
    await connection.commit()

    return result
  } catch (error) {
    await connection.rollback()
    throw error
  } finally {
    connection.release()
  }
}

export async function createOrder({ customer, items }: CreateOrderInput) {
  return withTransaction(async connection => {
    // FOR UPDATE locks the rows, so two customers cannot buy the last item.
    // Locking in id order keeps overlapping orders from deadlocking.
    const ids = items.map(item => item.productId).sort((a, b) => a - b)
    const [products] = await connection.query<
      (DatabaseProduct & RowDataPacket)[]
    >(
      "SELECT * FROM products WHERE id IN (?) ORDER BY id FOR UPDATE",
      [ids]
    )
    const productsById = new Map(
      products.map(product => [product.id, product])
    )

    const lines = items.map(item => {
      const product = productsById.get(item.productId)

      if (!product) {
        throw new OrderError(
          "A product in your cart is no longer available. Review your cart and try again."
        )
      }

      if (product.stock < item.quantity) {
        throw new OrderError(
          product.stock > 0
            ? `Only ${product.stock} of ${product.name} left. Review your cart and try again.`
            : `${product.name} is sold out. Review your cart and try again.`
        )
      }

      if (Math.round(product.price * 100) !== Math.round(item.price * 100)) {
        throw new OrderError(
          `The price of ${product.name} has changed. Review your cart and try again.`
        )
      }

      return {
        productId: product.id,
        name: product.name,
        price: product.price,
        quantity: item.quantity
      }
    })

    const publicId = randomUUID()
    const [result] = await connection.execute<ResultSetHeader>(
      `INSERT INTO orders
        (public_id, customer_name, email, phone, address, city, postal_code, notes, total)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        publicId,
        customer.name,
        customer.email,
        customer.phone,
        customer.address,
        customer.city,
        customer.postalCode,
        customer.notes,
        calculateTotal(lines)
      ]
    )

    for (const line of lines) {
      await connection.execute(
        `INSERT INTO order_items (order_id, product_id, name, price, quantity)
         VALUES (?, ?, ?, ?, ?)`,
        [result.insertId, line.productId, line.name, line.price, line.quantity]
      )
      await connection.execute(
        "UPDATE products SET stock = stock - ? WHERE id = ?",
        [line.quantity, line.productId]
      )
    }

    return publicId
  })
}

async function addItems(orders: DatabaseOrder[]): Promise<OrderWithItems[]> {
  if (orders.length === 0) {
    return []
  }

  const [items] = await db.query<(DatabaseOrderItem & RowDataPacket)[]>(
    "SELECT * FROM order_items WHERE order_id IN (?) ORDER BY id",
    [orders.map(order => order.id)]
  )

  return orders.map(order => ({
    ...order,
    items: items.filter(item => item.order_id === order.id)
  }))
}

export async function getOrderByPublicId(publicId: string) {
  const [rows] = await db.query<(DatabaseOrder & RowDataPacket)[]>(
    "SELECT * FROM orders WHERE public_id = ?",
    [publicId]
  )
  const [order] = await addItems(rows)

  return order ?? null
}

export async function getOrders({
  status,
  page,
  limit
}: {
  status?: OrderStatus
  page: number
  limit: number
}) {
  const where = status ? "WHERE status = ?" : ""
  const values = status ? [status] : []

  const [countRows] = await db.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS total FROM orders ${where}`,
    values
  )
  const [rows] = await db.query<(DatabaseOrder & RowDataPacket)[]>(
    `SELECT * FROM orders ${where} ORDER BY id DESC LIMIT ? OFFSET ?`,
    [...values, limit, (page - 1) * limit]
  )

  return {
    orders: await addItems(rows),
    totalPages: Math.ceil(Number(countRows[0].total) / limit)
  }
}

export async function updateOrderStatus(id: number, status: OrderStatus) {
  await withTransaction(async connection => {
    const [rows] = await connection.query<(DatabaseOrder & RowDataPacket)[]>(
      "SELECT * FROM orders WHERE id = ? FOR UPDATE",
      [id]
    )
    const order = rows[0]

    // Cancelling is final, because its items may already be sold to others.
    if (!order || order.status === "cancelled" || order.status === status) {
      return
    }

    await connection.execute(
      "UPDATE orders SET status = ? WHERE id = ?",
      [status, id]
    )

    if (status === "cancelled") {
      // Sorted by product, to lock rows in the same order as createOrder.
      const [items] = await connection.query<
        (DatabaseOrderItem & RowDataPacket)[]
      >(
        "SELECT * FROM order_items WHERE order_id = ? ORDER BY product_id",
        [id]
      )

      for (const item of items) {
        await connection.execute(
          "UPDATE products SET stock = stock + ? WHERE id = ?",
          [item.quantity, item.product_id]
        )
      }
    }
  })
}
