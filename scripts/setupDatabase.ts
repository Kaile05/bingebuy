import dotenv from "dotenv"
import { readFile } from "node:fs/promises"
import mysql from "mysql2/promise"

dotenv.config({ path: ".env.local" })

async function setupDatabase() {
  const database = process.env.DB_NAME

  if (!database) {
    throw new Error("DB_NAME is missing. Copy .env.example to .env.local first.")
  }

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    multipleStatements: true
  })

  try {
    await connection.query("CREATE DATABASE IF NOT EXISTS ??", [database])
    await connection.changeUser({ database })
    await connection.query(await readFile("db/schema.sql", "utf8"))
    console.log(`Database "${database}" is ready.`)
  } finally {
    await connection.end()
  }
}

setupDatabase().catch(error => {
  console.error(error)
  process.exitCode = 1
})
