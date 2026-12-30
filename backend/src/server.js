import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";
import { pool } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import publicRoutes from "./routes/public.js";
import adminRoutes from "./routes/admin.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;
const PgSession = connectPgSimple(session);
const isProduction = process.env.NODE_ENV === "production";
// Allow local HTTP Docker runs by setting COOKIE_SECURE=false; defaults to secure in production
const secureCookie =
  process.env.COOKIE_SECURE !== undefined
    ? process.env.COOKIE_SECURE === "true"
    : isProduction;

// Trust the first proxy (Nginx/Cloudflare) in production so rate limits see real user IPs
if (isProduction) {
  app.set("trust proxy", 1);
}

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());

// Store login sessions inside PostgreSQL instead of RAM
app.use(
  session({
    store: new PgSession({
      pool,
      createTableIfMissing: true, // auto-creates the "session" table on first run
    }),
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true, // JS in the browser cannot read this cookie (stops XSS theft)
      secure: secureCookie, // HTTPS-only by default in production; override with COOKIE_SECURE
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    },
  })
);

// Health check: proves Express + PostgreSQL are both running
app.get("/api/health", async (req, res) => {
  try {
    const result = await pool.query("SELECT COUNT(*)::int AS quiz_count FROM quizzes");
    res.json({ ok: true, quizzes_in_db: result.rows[0].quiz_count });
  } catch (err) {
    console.error("Health check failed:", err.message);
    res.status(500).json({ ok: false, error: "Database connection failed" });
  }
});

// Mount authentication routes (/api/auth/login, /logout, /me)
app.use("/api/auth", authRoutes);
app.use("/api", publicRoutes);
app.use("/api/admin", adminRoutes);

// Global error handler — must be mounted AFTER all routes
app.use((err, req, res, next) => {
  // Multer-specific errors (file too large, too many files, unexpected field)
  if (err.name === "MulterError") {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({
        error: `Screenshot is too large. Maximum size is ${process.env.MAX_UPLOAD_MB || 3} MB.`,
      });
    }
    return res.status(400).json({ error: `Upload error: ${err.message}` });
  }

  // Our custom fileFilter error or any error with an explicit status
  if (err.status) {
    return res.status(err.status).json({ error: err.message });
  }

  // Fallback for unexpected server crashes
  console.error("Unhandled server error:", err);
  return res.status(500).json({ error: "Something went wrong on the server" });
});


app.listen(PORT, () => {
  console.log(`Backend running on http://localhost:${PORT}`);
});
