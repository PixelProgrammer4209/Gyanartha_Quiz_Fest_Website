import multer from "multer";
import fs from "fs";
import fsp from "fs/promises";
import crypto from "crypto";
import { fileTypeFromFile } from "file-type";

const uploadDir = process.env.UPLOAD_DIR || "./uploads";
const maxSizeMb = Number(process.env.MAX_UPLOAD_MB) || 3;

fs.mkdirSync(uploadDir, { recursive: true });

const ALLOWED_MIME_TYPES = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = ALLOWED_MIME_TYPES[file.mimetype] || ".bin";
    cb(null, `${crypto.randomUUID()}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  if (ALLOWED_MIME_TYPES[file.mimetype]) {
    cb(null, true);
  } else {
    const err = new Error("Only JPG, PNG, or WebP screenshots are allowed");
    err.status = 400;
    cb(err, false);
  }
};

export const uploadScreenshot = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: maxSizeMb * 1024 * 1024,
    files: 1,
  },
});

// Inspect the actual first bytes of the saved file ("checking the ID, not the name tag")
export async function verifyImageSignature(req, res, next) {
  if (!req.file) return next(); // screenshot is optional

  try {
    const detected = await fileTypeFromFile(req.file.path);

    if (!detected || !ALLOWED_MIME_TYPES[detected.mime]) {
      await fsp.unlink(req.file.path).catch(() => {}); // delete fake/corrupt file
      return res.status(400).json({
        error: "Invalid image file. Please upload a real JPG, PNG, or WebP screenshot.",
      });
    }

    next();
  } catch (err) {
    await fsp.unlink(req.file.path).catch(() => {});
    next(err);
  }
}
