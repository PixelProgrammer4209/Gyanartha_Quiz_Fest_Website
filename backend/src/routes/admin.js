import express from "express";
import path from "path";
import fsp from "fs/promises";
import { z } from "zod";
import { pool } from "../config/db.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { sendVerificationEmail } from "../services/mailer.js";

const router = express.Router();
const uploadDir = path.resolve(process.env.UPLOAD_DIR || "./uploads");

// Protect every route in this file: must be logged in AND be admin or organizer
router.use(requireAuth, requireRole("admin", "organizer"));

const verifySchema = z.object({
  status: z.enum(["verified", "rejected"]),
  rejection_note: z.string().trim().max(300).optional().nullable(),
});

const checkinSchema = z.object({
  checked_in: z.boolean(),
});

const quizUpdateSchema = z.object({
  title: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(1000).optional(),
  slot_time: z.string().trim().max(50).optional(),
  fee_inr: z.coerce.number().int().min(0).optional(),
  prize_pool: z.string().trim().max(100).optional(),
  quizmaster_name: z.string().trim().max(100).optional(),
  is_registration_open: z.boolean().optional(),
});

const ALLOWED_SETTING_KEYS = [
  "fest_dates",
  "venue",
  "upi_id",
  "whatsapp_group_link",
  "registrations_open",
];

// 1. GET /api/admin/registrations?status=pending&search=GYN
router.get("/registrations", async (req, res, next) => {
  const { status, search } = req.query;
  const conditions = [];
  const params = [];

  if (status && ["pending", "verified", "rejected"].includes(status)) {
    params.push(status);
    conditions.push(`r.payment_status = $${params.length}`);
  }

  if (search && String(search).trim() !== "") {
    params.push(`%${String(search).trim()}%`);
    conditions.push(
      `(r.reg_code ILIKE $${params.length} OR r.team_name ILIKE $${params.length} OR r.utr_number ILIKE $${params.length})`,
    );
  }

  const whereClause =
    conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  try {
    const result = await pool.query(
      `SELECT
         r.id, r.reg_code, r.team_name, r.total_fee_inr, r.utr_number,
         r.screenshot_path, r.payment_status, r.rejection_note,
         r.verified_by, r.verified_at, r.email_sent, r.checked_in, r.created_at,
         COALESCE(
           (SELECT json_agg(json_build_object(
              'id', tm.id, 'is_leader', tm.is_leader, 'full_name', tm.full_name,
              'age', tm.age, 'email', tm.email, 'phone', tm.phone, 'category', tm.category
            ) ORDER BY tm.is_leader DESC, tm.id ASC)
            FROM team_members tm WHERE tm.registration_id = r.id),
           '[]'::json
         ) AS members,
         COALESCE(
           (SELECT json_agg(json_build_object(
              'id', q.id, 'title', q.title, 'quiz_day', q.quiz_day
            ) ORDER BY q.quiz_day ASC, q.id ASC)
            FROM registration_quizzes rq
            JOIN quizzes q ON q.id = rq.quiz_id
            WHERE rq.registration_id = r.id),
           '[]'::json
         ) AS quizzes
       FROM registrations r
       ${whereClause}
       ORDER BY r.created_at DESC`,
      params,
    );

    res.json({ registrations: result.rows });
  } catch (err) {
    next(err);
  }
});

// 2. GET /api/admin/registrations/:id/screenshot
router.get("/registrations/:id/screenshot", async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid registration ID" });
  }

  try {
    const result = await pool.query(
      "SELECT screenshot_path FROM registrations WHERE id = $1",
      [id],
    );

    const filename = result.rows[0]?.screenshot_path;
    if (!filename) {
      return res
        .status(404)
        .json({ error: "No screenshot found for this registration" });
    }

    // path.basename strips any "../" tricks so nobody can read files outside uploads/
    const safePath = path.join(uploadDir, path.basename(filename));
    await fsp.access(safePath);
    res.sendFile(safePath);
  } catch (err) {
    if (err.code === "ENOENT") {
      return res.status(404).json({ error: "Screenshot file missing on disk" });
    }
    next(err);
  }
});

// 3. PATCH /api/admin/registrations/:id/verify
router.patch("/registrations/:id/verify", async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid registration ID" });
  }

  const parsed = verifySchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({ error: "Status must be 'verified' or 'rejected'" });
  }

  const { status, rejection_note } = parsed.data;

  try {
    const result = await pool.query(
      `UPDATE registrations
       SET payment_status = $1,
           rejection_note = $2,
           verified_by = $3,
           verified_at = NOW()
       WHERE id = $4
       RETURNING id, reg_code, team_name, payment_status, rejection_note, verified_by, verified_at, email_sent`,
      [
        status,
        status === "rejected" ? rejection_note || null : null,
        req.user.id,
        id,
      ],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Registration not found" });
    }

    const registration = result.rows[0];
    let emailStatus = "not_applicable";

    // Only send the WhatsApp link when newly verified AND not already emailed
    if (status === "verified" && !registration.email_sent) {
      try {
        const leaderRes = await pool.query(
          `SELECT full_name, email
           FROM team_members
           WHERE registration_id = $1 AND is_leader = true
           LIMIT 1`,
          [id],
        );

        const quizzesRes = await pool.query(
          `SELECT q.title, q.quiz_day
           FROM registration_quizzes rq
           JOIN quizzes q ON q.id = rq.quiz_id
           WHERE rq.registration_id = $1
           ORDER BY q.quiz_day ASC, q.id ASC`,
          [id],
        );

        const waRes = await pool.query(
          `SELECT value FROM site_settings WHERE key = 'whatsapp_group_link'`,
        );

        const leader = leaderRes.rows[0];
        const whatsappLink = waRes.rows[0]?.value || "Link coming soon";

        if (leader) {
          const mailResult = await sendVerificationEmail({
            to: leader.email,
            leaderName: leader.full_name,
            teamName: registration.team_name,
            regCode: registration.reg_code,
            whatsappLink,
            quizzes: quizzesRes.rows,
          });

          if (!mailResult.skipped) {
            await pool.query(
              `UPDATE registrations SET email_sent = true WHERE id = $1`,
              [id],
            );
            registration.email_sent = true;
            emailStatus = "sent";
          } else {
            emailStatus = "skipped_no_smtp";
          }
        }
      } catch (mailErr) {
        // Payment stays verified even if the email server hiccups
        console.error("Verification email failed:", mailErr.message);
        emailStatus = "failed";
      }
    }

    res.json({ registration, email_status: emailStatus });
  } catch (err) {
    next(err);
  }
});

// 4. PATCH /api/admin/registrations/:id/checkin
router.patch("/registrations/:id/checkin", async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid registration ID" });
  }

  const parsed = checkinSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "checked_in must be a boolean" });
  }

  try {
    const result = await pool.query(
      `UPDATE registrations
       SET checked_in = $1
       WHERE id = $2
       RETURNING id, reg_code, checked_in`,
      [parsed.data.checked_in, id],
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Registration not found" });
    }

    res.json({ registration: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

// 5. GET /api/admin/settings (ADMIN ONLY — includes whatsapp_group_link)
router.get("/settings", requireRole("admin"), async (req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT key, value, updated_at FROM site_settings ORDER BY key ASC",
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

// 6. PATCH /api/admin/settings (ADMIN ONLY)
router.patch("/settings", requireRole("admin"), async (req, res, next) => {
  const entries = Object.entries(req.body || {}).filter(([key]) =>
    ALLOWED_SETTING_KEYS.includes(key),
  );

  if (entries.length === 0) {
    return res.status(400).json({ error: "No valid settings provided" });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    for (const [key, value] of entries) {
      await client.query(
        `INSERT INTO site_settings (key, value, updated_at)
         VALUES ($1, $2, NOW())
         ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
        [key, String(value)],
      );
    }
    await client.query("COMMIT");
    res.json({ ok: true });
  } catch (err) {
    await client.query("ROLLBACK").catch(() => {});
    next(err);
  } finally {
    client.release();
  }
});

// 7. PATCH /api/admin/quizzes/:id (ADMIN ONLY)
router.patch("/quizzes/:id", requireRole("admin"), async (req, res, next) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: "Invalid quiz ID" });
  }

  const parsed = quizUpdateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res
      .status(400)
      .json({
        error: "Invalid quiz fields",
        details: parsed.error.flatten().fieldErrors,
      });
  }

  const updates = Object.entries(parsed.data);
  if (updates.length === 0) {
    return res.status(400).json({ error: "No fields provided to update" });
  }

  const setClauses = updates.map(([col], i) => `${col} = $${i + 1}`);
  const values = updates.map(([, val]) => val);
  values.push(id);

  try {
    const result = await pool.query(
      `UPDATE quizzes
       SET ${setClauses.join(", ")}
       WHERE id = $${values.length}
       RETURNING *`,
      values,
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Quiz not found" });
    }

    res.json({ quiz: result.rows[0] });
  } catch (err) {
    next(err);
  }
});

export default router;
