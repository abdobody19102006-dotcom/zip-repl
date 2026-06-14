import { Router } from "express";
import { db, achievementsTable } from "@workspace/db";
import {
  CreateAchievementBody,
  DeleteAchievementParams,
} from "@workspace/api-zod";
import { eq, desc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAdmin";

const router = Router();

router.get("/achievements", async (req, res) => {
  try {
    const achievements = await db.select().from(achievementsTable).orderBy(desc(achievementsTable.createdAt));
    res.json(achievements);
  } catch (err) {
    req.log.error({ err }, "Failed to list achievements");
    res.status(500).json({ error: "Failed to list achievements" });
  }
});

router.post("/achievements", requireAdmin, async (req, res) => {
  const parsed = CreateAchievementBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  try {
    const [achievement] = await db.insert(achievementsTable).values(parsed.data).returning();
    res.status(201).json(achievement);
  } catch (err) {
    req.log.error({ err }, "Failed to create achievement");
    res.status(500).json({ error: "Failed to create achievement" });
  }
});

router.patch("/achievements/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    const [achievement] = await db.update(achievementsTable)
      .set({ ...(req.body as object) })
      .where(eq(achievementsTable.id, id))
      .returning();
    if (!achievement) { res.status(404).json({ error: "Achievement not found" }); return; }
    res.json(achievement);
  } catch (err) {
    req.log.error({ err }, "Failed to update achievement");
    res.status(500).json({ error: "Failed to update achievement" });
  }
});

router.delete("/achievements/:id", requireAdmin, async (req, res) => {
  const parsed = DeleteAchievementParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  try {
    await db.delete(achievementsTable).where(eq(achievementsTable.id, parsed.data.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete achievement");
    res.status(500).json({ error: "Failed to delete achievement" });
  }
});

export default router;
