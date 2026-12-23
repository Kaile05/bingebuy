import mysql from "mysql2/promise"

function createPool() {
  return mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    // Without this, DECIMAL columns such as price arrive as strings.
    decimalNumbers: true
  })
}

// Reuse one pool across hot reloads, so development does not run out of
// connections.
const globalForDb = globalThis as unknown as {
  dbPool?: ReturnType<typeof createPool>
}

export const db = globalForDb.dbPool ?? createPool()

if (process.env.NODE_ENV !== "production") {
  globalForDb.dbPool = db
}
