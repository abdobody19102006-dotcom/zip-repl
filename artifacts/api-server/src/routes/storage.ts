import { Router, type Request, type Response } from "express";
import { existsSync, mkdirSync, writeFileSync, createReadStream, statSync } from "fs";
import path from "path";
import { randomUUID } from "crypto";
import { requireAdmin } from "../middlewares/requireAdmin";

// ─── Upload directory ─────────────────────────────────────────────────────────
// Store inside the workspace so files survive server restarts.
const UPLOAD_BASE = path.join(
  process.env.HOME ?? "/home/runner",
  "workspace",
  "data",
  "uploads",
);

// Category folders keyed by MIME prefix / extension
function getCategory(contentType: string, filename: string): string {
  const ext = path.extname(filename).toLowerCase();
  if (contentType.startsWith("image/")) return "photos";
  if (contentType.startsWith("video/")) return "videos";
  if (contentType.startsWith("audio/")) return "audio";
  if ([".pdf", ".doc", ".docx"].includes(ext)) return "documents";
  if ([".txt", ".json"].includes(ext)) return "documents";
  return "memories";
}

// MIME type guessing for serve
const MIME: Record<string, string> = {
  ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
  ".gif": "image/gif", ".webp": "image/webp", ".svg": "image/svg+xml",
  ".mp4": "video/mp4", ".webm": "video/webm", ".mov": "video/quicktime",
  ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wav": "audio/wav",
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".txt": "text/plain", ".json": "application/json",
};

// Ensure all category folders exist on startup
["photos", "videos", "audio", "documents", "memories"].forEach(cat => {
  const dir = path.join(UPLOAD_BASE, cat);
  if (!existsSync(dir)) mkdirSync(dir, { recursive: true });
});

const router = Router();

// ─── POST /storage/upload ─────────────────────────────────────────────────────
// Accepts raw binary body. Query: ?name=filename&contentType=image/jpeg
// Returns { url, name, size, category }
router.post("/storage/upload", requireAdmin, async (req: Request, res: Response) => {
  try {
    const contentType =
      (req.query.contentType as string) ||
      (req.headers["content-type"] as string) ||
      "application/octet-stream";
    const originalName = (req.query.name as string) || "upload";
    const category = getCategory(contentType, originalName);

    const dir = path.join(UPLOAD_BASE, category);
    if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

    const ext = path.extname(originalName) || "";
    const filename = `${randomUUID()}${ext}`;
    const filepath = path.join(dir, filename);

    // Collect body chunks
    const chunks: Buffer[] = [];
    await new Promise<void>((resolve, reject) => {
      req.on("data", (chunk: Buffer) => chunks.push(chunk));
      req.on("end", resolve);
      req.on("error", reject);
    });
    const body = Buffer.concat(chunks);

    if (body.length === 0) {
      res.status(400).json({ error: "Empty file" });
      return;
    }

    writeFileSync(filepath, body);

    const url = `/api/uploads/${category}/${filename}`;
    res.json({ url, name: originalName, size: body.length, category });
  } catch (err) {
    req.log.error({ err }, "Local upload failed");
    res.status(500).json({ error: "Upload failed — could not save file" });
  }
});

// ─── GET /uploads/:category/:filename ────────────────────────────────────────
// Serves uploaded files. Public read access (no auth needed to view files).
router.get("/uploads/:category/:filename", (req: Request, res: Response) => {
  try {
    // Sanitise — prevent path traversal
    const category = path.basename(String(req.params.category));
    const filename = path.basename(String(req.params.filename));
    const filepath = path.join(UPLOAD_BASE, category, filename);

    if (!existsSync(filepath)) {
      res.status(404).json({ error: "File not found" });
      return;
    }

    const ext = path.extname(filename).toLowerCase();
    const mime = MIME[ext] ?? "application/octet-stream";
    const stat = statSync(filepath);

    res.setHeader("Content-Type", mime);
    res.setHeader("Content-Length", stat.size);
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");

    createReadStream(filepath).pipe(res);
  } catch (err) {
    req.log.error({ err }, "Failed to serve file");
    res.status(500).json({ error: "Failed to serve file" });
  }
});

// ─── GET /uploads/list/:category ─────────────────────────────────────────────
// List all uploaded files in a category (admin only)
router.get("/uploads/list/:category", requireAdmin, (req: Request, res: Response) => {
  try {
    const category = path.basename(String(req.params.category));
    const dir = path.join(UPLOAD_BASE, category);
    if (!existsSync(dir)) { res.json([]); return; }

    const { readdirSync } = require("fs") as typeof import("fs");
    const files = readdirSync(dir).map((filename: string) => {
      const stat = statSync(path.join(dir, filename));
      return {
        filename,
        category,
        url: `/api/uploads/${category}/${filename}`,
        size: stat.size,
        createdAt: stat.birthtime.toISOString(),
      };
    });
    res.json(files);
  } catch (err) {
    req.log.error({ err }, "Failed to list uploads");
    res.status(500).json({ error: "Failed to list uploads" });
  }
});

// ─── Legacy stub ─────────────────────────────────────────────────────────────
// Old object-storage presigned URL endpoint — now unsupported
router.post("/storage/uploads/request-url", (_req: Request, res: Response) => {
  res.status(410).json({ error: "Use POST /api/storage/upload instead (local storage)" });
});

// Old GCS object serve routes — return 404 gracefully
router.get("/storage/public-objects/*path", (_req: Request, res: Response) => {
  res.status(404).json({ error: "File not found (migrated to local storage)" });
});
router.get("/storage/objects/*path", (_req: Request, res: Response) => {
  res.status(404).json({ error: "File not found (migrated to local storage)" });
});

export default router;
