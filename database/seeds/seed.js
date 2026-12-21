-- Seed script for initial data
-- Runs after migrations to populate default data

const { pool } = require("../backend/src/config/db");

// Initialize default quizzes if not exist
const seedQuizzes = async () => {
  try {
    // Quizzes are already inserted in 001_init.sql
    console.log("Quizzes initialized");
  } catch (err) {
    console.error("Error seeding quizzes:", err);
  }
};

const seedAdminUser = async () => {
  try {
    // Admin user is already inserted in 001_init.sql
    console.log("Admin user initialized");
  } catch (err) {
    console.error("Error seeding admin user:", err);
  }
};

module.exports = {
  seedQuizzes,
  seedAdminUser,
};
