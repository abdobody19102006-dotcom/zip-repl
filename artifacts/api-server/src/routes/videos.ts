import { Router } from "express";
import { db, videosTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAdmin";
import { z } from "zod";

const router = Router();

const CreateVideoBody = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  videoUrl: z.string().min(1),
  thumbnailUrl: z.string().optional(),
  durationSeconds: z.number().optional(),
  category: z.string().optional(),
});

router.get("/videos", async (req, res) => {
  try {
    const items = await db.select().from(videosTable).orderBy(desc(videosTable.createdAt));
    res.json(items);
  } catch (err) {
    req.log.error({ err }, "Failed to list videos");
    res.status(500).json({ error: "Failed to list videos" });
  }
});

router.post("/videos", requireAdmin, async (req, res) => {
  const parsed = CreateVideoBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  try {
    const [item] = await db.insert(videosTable).values(parsed.data).returning();
    res.status(201).json(item);
  } catch (err) {
    req.log.error({ err }, "Failed to create video");
    res.status(500).json({ error: "Failed to create video" });
  }
});

router.delete("/videos/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    await db.delete(videosTable).where(eq(videosTable.id, id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete video");
    res.status(500).json({ error: "Failed to delete video" });
  }
});

export default router;
