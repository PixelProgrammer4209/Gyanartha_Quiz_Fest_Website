// Express server setup
// Connects database, registers routes, starts the server

require("dotenv").config();
const express = require("express");
const cors = require("cors");
const rateLimit = require("./middleware/rateLimit");
const publicRoutes = require("./routes/public");
const authRoutes = require("./routes/auth");
const adminRoutes = require("./routes/admin");

const { databaseURL, port, env } = require("./config/env");

const app = express();

// Middleware
app.use(cors({ origin: env === "development" ? "*" : true, credentials: true }));
app.use(express.json({ limit: "10kb" }));

// Rate limits for auth endpoints
app.use("/login", rateLimit({ max: 20, windowMs: 15 * 60 * 1000 }));
app.use("/register", rateLimit({ max: 30, windowMs: 15 * 60 * 1000 }));

// Routes
app.use("/quizzes", publicRoutes);
app.use("/auth", authRoutes);
app.use("/admin", adminRoutes);

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ message: "Internal server error" });
});

// Start server
const server = app.listen(port, () => {
  console.log(`Server running in ${env} mode on port ${port}`);
});

// Graceful shutdown
process.on("SIGTERM", () => {
  console.log("SIGTERM received. Shutting down gracefully...");
  server.close(() => {
    console.log("Server closed");
    process.exit(0);
  });
});

module.exports = app;