// Database connection pool using pg
// Configuration is read from environment variables

const { Pool } = require("pg");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Connection pool settings
  max: 20,
  min: 0,
  acquireTimeoutMillis: 30000,
});

pool.on("connect", () => {
  console.log("Database client connected");
});

pool.on("error", (err) => {
  console.error("Unexpected error on idle client", err);
  process.exit(1);
});

module.exports = {
  pool,
};