import dotenv from "dotenv"
import type { RowDataPacket } from "mysql2"

dotenv.config({ path: ".env.local" })

async function seedProducts() {
  const { db } = await import("@/lib/db")

  try {
    const [rows] = await db.query<RowDataPacket[]>(
      "SELECT COUNT(*) AS total FROM products"
    )

    if (Number(rows[0].total) > 0) {
      console.log("The products table already has data, so nothing was added.")
      return
    }

    const response = await fetch(
      "https://dummyjson.com/products?limit=0"
    )

    if (!response.ok) {
      throw new Error(`Could not download products (HTTP ${response.status})`)
    }

    const data = await response.json()
    const connection = await db.getConnection()

    try {
      await connection.beginTransaction()

      for (const product of data.products) {
        await connection.execute(
          `INSERT INTO products
            (name, description, price, category, brand, stock, image, rating)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            product.title,
            product.description,
            product.price,
            product.category,
            product.brand ?? null,
            product.stock,
            product.thumbnail,
            product.rating
          ]
        )
      }

      await connection.commit()
    } catch (error) {
      await connection.rollback()
      throw error
    } finally {
      connection.release()
    }

    console.log(`${data.products.length} products seeded successfully!`)
  } finally {
    await db.end()
  }
}

seedProducts().catch(error => {
  console.error(error)
  process.exitCode = 1
})
