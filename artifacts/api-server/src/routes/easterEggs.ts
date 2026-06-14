import { Router } from "express";
import { db, easterEggsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAdmin";
import { z } from "zod";

const router = Router();

const EasterEggInputSchema = z.object({
  title: z.string().min(1),
  triggerCode: z.string().min(1),
  content: z.string().min(1),
  contentType: z.enum(["text", "image", "video"]).default("text"),
  isActive: z.boolean().default(true),
});

router.get("/easter-eggs", async (req, res) => {
  try {
    const isAdmin = !!(req.session as unknown as Record<string, unknown>)?.isAdmin;
    const eggs = await db.select().from(easterEggsTable)
      .where(isAdmin ? undefined : eq(easterEggsTable.isActive, true))
      .orderBy(desc(easterEggsTable.createdAt));
    res.json(eggs);
  } catch (err) {
    req.log.error({ err }, "Failed to list easter eggs");
    res.status(500).json({ error: "Failed to list easter eggs" });
  }
});

router.get("/easter-eggs/trigger/:code", async (req, res) => {
  const code = req.params.code;
  try {
    const [egg] = await db.select().from(easterEggsTable)
      .where(eq(easterEggsTable.triggerCode, code));
    if (!egg || !egg.isActive) {
      res.status(404).json({ error: "Not found" });
      return;
    }
    res.json(egg);
  } catch (err) {
    req.log.error({ err }, "Failed to trigger easter egg");
    res.status(500).json({ error: "Failed to trigger easter egg" });
  }
});

router.post("/easter-eggs", requireAdmin, async (req, res) => {
  const parsed = EasterEggInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  try {
    const [egg] = await db.insert(easterEggsTable).values(parsed.data).returning();
    res.status(201).json(egg);
  } catch (err) {
    req.log.error({ err }, "Failed to create easter egg");
    res.status(500).json({ error: "Failed to create easter egg" });
  }
});

router.delete("/easter-eggs/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    await db.delete(easterEggsTable).where(eq(easterEggsTable.id, id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete easter egg");
    res.status(500).json({ error: "Failed to delete easter egg" });
  }
});

export default router;
