import { Router } from "express";
import { db, guestbookEntriesTable } from "@workspace/db";
import {
  CreateGuestbookEntryBody,
  DeleteGuestbookEntryParams,
} from "@workspace/api-zod";
import { eq, desc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAdmin";
import { z } from "zod";

const router = Router();

const UpdateGuestbookEntrySchema = z.object({ isApproved: z.boolean() });

router.get("/guestbook", async (req, res) => {
  try {
    const showAll = req.query.all === "true";
    const isAdmin = !!(req.session as unknown as Record<string, unknown>)?.isAdmin;

    if (showAll && isAdmin) {
      const entries = await db.select().from(guestbookEntriesTable).orderBy(desc(guestbookEntriesTable.createdAt));
      res.json(entries);
      return;
    }

    const entries = await db.select().from(guestbookEntriesTable)
      .where(eq(guestbookEntriesTable.isApproved, true))
      .orderBy(desc(guestbookEntriesTable.createdAt));
    res.json(entries);
  } catch (err) {
    req.log.error({ err }, "Failed to list guestbook entries");
    res.status(500).json({ error: "Failed to list guestbook entries" });
  }
});

router.post("/guestbook", async (req, res) => {
  const parsed = CreateGuestbookEntryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  try {
    const [entry] = await db.insert(guestbookEntriesTable).values({
      ...parsed.data,
      isApproved: false,
    }).returning();
    res.status(201).json(entry);
  } catch (err) {
    req.log.error({ err }, "Failed to create guestbook entry");
    res.status(500).json({ error: "Failed to create guestbook entry" });
  }
});

router.patch("/guestbook/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  const parsed = UpdateGuestbookEntrySchema.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: "Invalid request" }); return; }
  try {
    const [entry] = await db.update(guestbookEntriesTable)
      .set({ isApproved: parsed.data.isApproved })
      .where(eq(guestbookEntriesTable.id, id))
      .returning();
    if (!entry) { res.status(404).json({ error: "Not found" }); return; }
    res.json(entry);
  } catch (err) {
    req.log.error({ err }, "Failed to update guestbook entry");
    res.status(500).json({ error: "Failed to update guestbook entry" });
  }
});

router.delete("/guestbook/:id", requireAdmin, async (req, res) => {
  const parsed = DeleteGuestbookEntryParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  try {
    await db.delete(guestbookEntriesTable).where(eq(guestbookEntriesTable.id, parsed.data.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete guestbook entry");
    res.status(500).json({ error: "Failed to delete guestbook entry" });
  }
});

export default router;
