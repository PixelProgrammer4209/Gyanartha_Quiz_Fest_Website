// Admin routes
// Protected organizer/admin routes
// GET /admin/registrations - List all registrations
// PATCH /admin/registrations/:id/verify - Verify a registration
// PATCH /admin/registrations/:id/check-in - Mark team as checked in

const express = require("express");
const router = express.Router();
const { requireAuth, requireRole } = require("../middleware/auth");
const pool = require("../config/db").pool);

// Apply auth middleware to all admin routes
router.use(requireAuth);

// GET /admin/registrations - List all registrations (organizer/admin only)
router.get("/registrations", requireRole("organizer", "admin"), async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM registrations ORDER BY createdAt DESC");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /admin/registrations/:id/verify - Verify a registration
router.patch(
  "/registrations/:id/verify",
  requireRole("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      await pool.query(
        "UPDATE registrations SET status = 'verified' WHERE id = $1",
        [id]
      );
      res.json({ message: "Registration verified successfully", id });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

// PATCH /admin/registrations/:id/check-in - Mark team as checked in
router.patch(
  "/registrations/:id/check-in",
  requireRole("admin"),
  async (req, res) => {
    try {
      const { id } = req.params;
      await pool.query(
        "UPDATE registrations SET status = 'checked_in', checkedInAt = NOW() WHERE id = $1",
        [id]
      );
      res.json({ message: "Team checked in successfully", id });
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

module.exports = router;