// Auth routes
// POST /login - Login with credentials
// POST /logout - Logout user
// GET /me - Get current user info

const express = require("express");
const router = express.Router();
const pool = require("../config/db").pool;

// POST /login - Authenticate user
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    // TODO: Verify credentials against database
    // TODO: Generate JWT token
    // TODO: Set auth cookie with credentials: 'include'
    const token = "dummy-jwt-token";
    res.cookie("authToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });
    res.json({ message: "Logged in successfully", role: "organizer" });
  } catch (err) {
    res.status(401).json({ message: "Invalid credentials" });
  }
});

// GET /me - Get current user info
router.get("/me", async (req, res) => {
  try {
    // TODO: Get user from session/cookie
    res.json({ id: 1, email: "admin@gyanartha.in", role: "admin" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /logout - Clear auth cookie
router.post("/logout", (req, res) => {
  res.clearCookie("authToken");
  res.json({ message: "Logged out successfully" });
});

module.exports = router;