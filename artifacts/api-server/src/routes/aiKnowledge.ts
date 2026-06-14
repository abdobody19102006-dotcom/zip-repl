import { Router } from "express";
import { db, aiKnowledgeTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAdmin";
import { z } from "zod";

const router = Router();

const AiKnowledgeInputSchema = z.object({
  topic: z.string().min(1),
  content: z.string().min(1),
  category: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

router.get("/ai-knowledge", async (req, res) => {
  try {
    const entries = await db.select().from(aiKnowledgeTable).orderBy(desc(aiKnowledgeTable.updatedAt));
    res.json(entries);
  } catch (err) {
    req.log.error({ err }, "Failed to list AI knowledge");
    res.status(500).json({ error: "Failed to list AI knowledge" });
  }
});

router.post("/ai-knowledge", requireAdmin, async (req, res) => {
  const parsed = AiKnowledgeInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  try {
    const [entry] = await db.insert(aiKnowledgeTable).values(parsed.data).returning();
    res.status(201).json(entry);
  } catch (err) {
    req.log.error({ err }, "Failed to create AI knowledge");
    res.status(500).json({ error: "Failed to create AI knowledge" });
  }
});

router.patch("/ai-knowledge/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const parsed = AiKnowledgeInputSchema.partial().safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  try {
    const [entry] = await db.update(aiKnowledgeTable).set(parsed.data).where(eq(aiKnowledgeTable.id, id)).returning();
    if (!entry) { res.status(404).json({ error: "Not found" }); return; }
    res.json(entry);
  } catch (err) {
    req.log.error({ err }, "Failed to update AI knowledge");
    res.status(500).json({ error: "Failed to update AI knowledge" });
  }
});

router.delete("/ai-knowledge/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    await db.delete(aiKnowledgeTable).where(eq(aiKnowledgeTable.id, id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete AI knowledge");
    res.status(500).json({ error: "Failed to delete AI knowledge" });
  }
});

export default router;
