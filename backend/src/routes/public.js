// Public routes
// GET /quizzes - List all available quizzes
// POST /registrations - Create a new team registration

const express = require("express");
const router = express.Router();

// GET /quizzes - List available quizzes
router.get("/quizzes", (req, res) => {
  // TODO: Fetch quizzes from database
  res.json([
    { id: 1, title: "General Knowledge", maxMembers: 4, fee: "₹500" },
    { id: 2, title: "Science Quiz", maxMembers: 4, fee: "₹500" },
  ]);
});

// POST /registrations - Register a team
router.post("/registrations", async (req, res) => {
  try {
    const { teamName, members, quizId, upiTransactionId } = req.body;
    // TODO: Validate input, check quiz availability, create registration
    // TODO: Handle UPI payment verification
    const registration = {
      id: Date.now(),
      teamName,
      members,
      quizId,
      status: "pending",
      createdAt: new Date(),
    };
    res.status(201).json(registration);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;