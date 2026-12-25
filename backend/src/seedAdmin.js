import bcrypt from "bcrypt";
import dotenv from "dotenv";
import { pool } from "./config/db.js";

dotenv.config();

const name = "Sooraj";
const email = "admin@gyanartha.local";
const password = "ChangeMe123!";

async function seedAdmin() {
  const passwordHash = await bcrypt.hash(password, 12);
  await pool.query(
    `INSERT INTO users (name, email, password_hash, role)
     VALUES ($1, $2, $3, 'admin')
     ON CONFLICT (email) DO NOTHING`,
    [name, email.toLowerCase(), passwordHash]
  );
  console.log(`Seeded admin account: ${email}`);
  await pool.end();
}

seedAdmin().catch((err) => {
  console.error(err);
  process.exit(1);
});
