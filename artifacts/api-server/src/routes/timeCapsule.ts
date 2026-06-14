import { Router } from "express";
import { db, timeCapsuleTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAdmin";
import { z } from "zod";

const router = Router();

const TimeCapsuleInputSchema = z.object({
  title: z.string().min(1),
  content: z.string().min(1),
  contentType: z.enum(["text", "image", "video", "letter"]).default("text"),
  unlockDate: z.string().min(1),
  previewHint: z.string().optional(),
});

router.get("/time-capsule", async (req, res) => {
  try {
    const items = await db.select().from(timeCapsuleTable).orderBy(desc(timeCapsuleTable.unlockDate));
    const now = new Date();
    const result = items.map(item => ({
      ...item,
      isUnlocked: item.unlockDate <= now,
      content: item.unlockDate <= now ? item.content : null,
    }));
    res.json(result);
  } catch (err) {
    req.log.error({ err }, "Failed to list time capsule");
    res.status(500).json({ error: "Failed to list time capsule" });
  }
});

router.post("/time-capsule", requireAdmin, async (req, res) => {
  const parsed = TimeCapsuleInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  try {
    const [item] = await db.insert(timeCapsuleTable).values({
      ...parsed.data,
      unlockDate: new Date(parsed.data.unlockDate),
    }).returning();
    res.status(201).json({ ...item, isUnlocked: item.unlockDate <= new Date() });
  } catch (err) {
    req.log.error({ err }, "Failed to create time capsule item");
    res.status(500).json({ error: "Failed to create time capsule item" });
  }
});

router.delete("/time-capsule/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    await db.delete(timeCapsuleTable).where(eq(timeCapsuleTable.id, id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete time capsule item");
    res.status(500).json({ error: "Failed to delete time capsule item" });
  }
});

export default router;
