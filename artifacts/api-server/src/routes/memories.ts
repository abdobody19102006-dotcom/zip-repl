import { Router } from "express";
import { db, memoriesTable } from "@workspace/db";
import {
  ListMemoriesQueryParams,
  CreateMemoryBody,
  GetMemoryParams,
  UpdateMemoryParams,
  UpdateMemoryBody,
  DeleteMemoryParams,
} from "@workspace/api-zod";
import { eq, desc, sql } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAdmin";

const router = Router();

router.get("/memories", async (req, res) => {
  const parsed = ListMemoriesQueryParams.safeParse(req.query);
  const limit = parsed.success ? (parsed.data.limit ?? 20) : 20;
  const offset = parsed.success ? (parsed.data.offset ?? 0) : 0;
  const category = parsed.success ? parsed.data.category : undefined;

  try {
    if (category) {
      const items = await db.select().from(memoriesTable)
        .where(eq(memoriesTable.category, category))
        .orderBy(desc(memoriesTable.createdAt))
        .limit(limit)
        .offset(offset);
      const totalResult = await db.select({ count: sql<number>`count(*)::int` }).from(memoriesTable).where(eq(memoriesTable.category, category));
      res.json({ items, total: totalResult[0]?.count ?? 0 });
      return;
    }

    const items = await db.select().from(memoriesTable).orderBy(desc(memoriesTable.createdAt)).limit(limit).offset(offset);
    const totalResult = await db.select({ count: sql<number>`count(*)::int` }).from(memoriesTable);
    res.json({ items, total: totalResult[0]?.count ?? 0 });
  } catch (err) {
    req.log.error({ err }, "Failed to list memories");
    res.status(500).json({ error: "Failed to list memories" });
  }
});

router.get("/memories/:id", async (req, res) => {
  const parsed = GetMemoryParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  try {
    const [memory] = await db.select().from(memoriesTable).where(eq(memoriesTable.id, parsed.data.id));
    if (!memory) {
      res.status(404).json({ error: "Memory not found" });
      return;
    }
    res.json(memory);
  } catch (err) {
    req.log.error({ err }, "Failed to get memory");
    res.status(500).json({ error: "Failed to get memory" });
  }
});

router.post("/memories", requireAdmin, async (req, res) => {
  const parsed = CreateMemoryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  try {
    const [memory] = await db.insert(memoriesTable).values(parsed.data).returning();
    res.status(201).json(memory);
  } catch (err) {
    req.log.error({ err }, "Failed to create memory");
    res.status(500).json({ error: "Failed to create memory" });
  }
});

router.patch("/memories/:id", requireAdmin, async (req, res) => {
  const paramParsed = UpdateMemoryParams.safeParse({ id: Number(req.params.id) });
  const bodyParsed = UpdateMemoryBody.safeParse(req.body);
  if (!paramParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  try {
    const [memory] = await db.update(memoriesTable)
      .set(bodyParsed.data)
      .where(eq(memoriesTable.id, paramParsed.data.id))
      .returning();
    if (!memory) {
      res.status(404).json({ error: "Memory not found" });
      return;
    }
    res.json(memory);
  } catch (err) {
    req.log.error({ err }, "Failed to update memory");
    res.status(500).json({ error: "Failed to update memory" });
  }
});

router.delete("/memories/:id", requireAdmin, async (req, res) => {
  const parsed = DeleteMemoryParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  try {
    await db.delete(memoriesTable).where(eq(memoriesTable.id, parsed.data.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete memory");
    res.status(500).json({ error: "Failed to delete memory" });
  }
});

export default router;
