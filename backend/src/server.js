import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./config/db.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true, // required so HttpOnly session cookies work across origins
  })
);
app.use(express.json());

// Quick sanity check: proves Express AND Postgres are both talking
app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query("SELECT COUNT(*)::int AS quiz_count FROM quizzes");
    res.json({ ok: true, quizzes_in_db: result.rows[0].quiz_count });
  } catch (err) {
    console.error("Health check failed:", err.message);
    res.status(500).json({ ok: false, error: "Database connection failed" });
  }
});

app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
