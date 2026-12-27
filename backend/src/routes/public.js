import express from "express";
import crypto from "crypto";
import fsp from "fs/promises";
import { z } from "zod";
import { pool } from "../config/db.js";
import { uploadScreenshot, verifyImageSignature } from "../middleware/upload.js";

const router = express.Router();

// Validation rules for each team member
const memberSchema = z.object({
  full_name: z.string().trim().min(2, "Name is too short").max(120),
  age: z.coerce.number().int().min(5).max(119).optional(),
  email: z.string().trim().email("Invalid email address").max(150),
  phone: z.string().trim().min(8).max(20).optional(),
  category: z.enum(["school", "college", "working_professional"]),
});

// Validation rules for the whole registration form
const registrationSchema = z.object({
  team_name: z.string().trim().max(120).optional().nullable(),
  utr_number: z
    .string()
    .trim()
    .min(6, "Enter a valid UTR / transaction ID")
    .max(50),
  quiz_ids: z
    .array(z.coerce.number().int().positive())
    .min(1, "Select at least 1 quiz")
    .max(4),
  members: z
    .array(memberSchema)
    .min(1, "At least 1 participant is required")
    .max(4, "Maximum 4 members per team"),
});

// Helper: delete an uploaded screenshot if validation or DB insert fails
async function cleanupFile(file) {
  if (file?.path) {
    await fsp.unlink(file.path).catch(() => {});
  }
}

// 1. GET /api/quizzes
router.get("/quizzes", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, slug, title, description, quiz_day, slot_time,
              fee_inr, prize_pool, quizmaster_name, is_registration_open
       FROM quizzes
       ORDER BY quiz_day ASC, id ASC`
    );
    res.json({ quizzes: result.rows });
  } catch (err) {
    next(err);
  }
});

// 2. GET /api/settings (strictly allowlisted public keys — NO whatsapp link here!)
router.get("/settings", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT key, value
       FROM site_settings
       WHERE key IN ('fest_dates', 'venue', 'upi_id', 'registrations_open')`
    );

    const settings = {};
    for (const row of result.rows) {
      settings[row.key] = row.value;
    }

    res.json({ settings });
  } catch (err) {
    next(err);
  }
});

// 3. POST /api/registrations
router.post(
  "/registrations",
  uploadScreenshot.single("screenshot"),
  verifyImageSignature,
  async (req, res, next) => {
    // Parse JSON strings because multipart/form-data sends every text field as a string
    let quizIds;
    let members;
    try {
      quizIds = JSON.parse(req.body.quiz_ids || "[]");
      members = JSON.parse(req.body.members || "[]");
    } catch {
      await cleanupFile(req.file);
      return res.status(400).json({ error: "Invalid quiz_ids or members format" });
    }

    // Confirm both are arrays before touching Set(...) or Zod
    if (!Array.isArray(quizIds) || !Array.isArray(members)) {
      await cleanupFile(req.file);
      return res.status(400).json({ error: "quiz_ids and members must be JSON arrays" });
    }

    // Deduplicate quiz_ids so selecting [1, 1] doesn't double-charge
    const uniqueQuizIds = [...new Set(quizIds)];

    const parsed = registrationSchema.safeParse({
      team_name: req.body.team_name || null,
      utr_number: req.body.utr_number,
      quiz_ids: uniqueQuizIds,
      members,
    });

    if (!parsed.success) {
      await cleanupFile(req.file);
      return res.status(400).json({
        error: "Please check your registration details",
        details: parsed.error.flatten().fieldErrors,
      });
    }

    const data = parsed.data;
    const memberEmails = data.members.map((m) => m.email.toLowerCase());
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      // Check global registrations_open toggle
      const toggleRes = await client.query(
        "SELECT value FROM site_settings WHERE key = 'registrations_open'"
      );
      if (toggleRes.rows[0]?.value !== "true") {
        await client.query("ROLLBACK");
        await cleanupFile(req.file);
        return res.status(403).json({ error: "Registrations are currently closed" });
      }

      // Fetch selected quizzes and calculate total fee ON THE SERVER (never trust frontend math)
      const quizRes = await client.query(
        `SELECT id, title, fee_inr, is_registration_open
         FROM quizzes
         WHERE id = ANY($1::int[])`,
        [data.quiz_ids]
      );

      if (quizRes.rows.length !== data.quiz_ids.length) {
        await client.query("ROLLBACK");
        await cleanupFile(req.file);
        return res.status(400).json({ error: "One or more selected quizzes do not exist" });
      }

      const closedQuiz = quizRes.rows.find((q) => !q.is_registration_open);
      if (closedQuiz) {
        await client.query("ROLLBACK");
        await cleanupFile(req.file);
        return res.status(400).json({
          error: `Registration is closed for ${closedQuiz.title}`,
        });
      }

      const totalFee = quizRes.rows.reduce((sum, q) => sum + q.fee_inr, 0);

      // Block an email from registering for the exact same quiz twice
      const dupRes = await client.query(
        `SELECT tm.email, q.title
         FROM team_members tm
         JOIN registration_quizzes rq ON rq.registration_id = tm.registration_id
         JOIN registrations r ON r.id = tm.registration_id
         JOIN quizzes q ON q.id = rq.quiz_id
         WHERE LOWER(tm.email) = ANY($1::text[])
           AND rq.quiz_id = ANY($2::int[])
           AND r.payment_status != 'rejected'
         LIMIT 1`,
        [memberEmails, data.quiz_ids]
      );

      if (dupRes.rows.length > 0) {
        await client.query("ROLLBACK");
        await cleanupFile(req.file);
        return res.status(409).json({
          error: `${dupRes.rows[0].email} is already registered for ${dupRes.rows[0].title}`,
        });
      }

      const regCode = `GYN-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;

      // 1. Insert registration row (payment_status defaults to 'pending')
      const regInsert = await client.query(
        `INSERT INTO registrations (reg_code, team_name, total_fee_inr, utr_number, screenshot_path)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, reg_code, total_fee_inr, payment_status`,
        [
          regCode,
          data.team_name || null,
          totalFee,
          data.utr_number,
          req.file ? req.file.filename : null,
        ]
      );

      const registration = regInsert.rows[0];

      // 2. Insert 1–4 team members (index 0 is the team leader)
      for (let i = 0; i < data.members.length; i++) {
        const m = data.members[i];
        await client.query(
          `INSERT INTO team_members (registration_id, is_leader, full_name, age, email, phone, category)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [
            registration.id,
            i === 0,
            m.full_name,
            m.age || null,
            m.email.toLowerCase(),
            m.phone || null,
            m.category,
          ]
        );
      }

      // 3. Link selected quizzes
      for (const quizId of data.quiz_ids) {
        await client.query(
          `INSERT INTO registration_quizzes (registration_id, quiz_id)
           VALUES ($1, $2)`,
          [registration.id, quizId]
        );
      }

      await client.query("COMMIT");

      res.status(201).json({
        message: "Registration submitted! Verification is pending.",
        registration,
      });
    } catch (err) {
      await client.query("ROLLBACK").catch(() => {});
      await cleanupFile(req.file);

      // PostgreSQL error code 23505 = UNIQUE constraint violation (e.g. duplicate UTR)
      if (err.code === "23505") {
        return res.status(409).json({
          error: "This UTR / transaction ID has already been used.",
        });
      }

      next(err);
    } finally {
      client.release();
    }
  }
);

export default router;
