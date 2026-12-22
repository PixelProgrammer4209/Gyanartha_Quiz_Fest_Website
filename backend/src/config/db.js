import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Log an unexpected idle client error instead of silently ignoring it
pool.on("error", (err) => {
  console.error("Unexpected PostgreSQL pool error:", err);
});
