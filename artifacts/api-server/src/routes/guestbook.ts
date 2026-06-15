import { Router } from "express";
import { db, guestbookEntriesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAdmin";
import { z } from "zod";

const router = Router();

const CreateEntrySchema = z.object({
  authorName: z.string().min(2, "Name must be at least 2 characters").max(50, "Name too long"),
  message: z.string().min(5, "Message must be at least 5 characters").max(1000, "Message too long"),
  relationship: z.string().max(50).optional(),
});

const UpdateStatusSchema = z.object({
  status: z.enum(["approved", "rejected"]),
});

router.get("/guestbook", async (req, res) => {
  try {
    const isAdmin = req.session.adminAuthenticated === true;
    const showAll = req.query.all === "true" && isAdmin;

    if (showAll) {
      const entries = await db
        .select()
        .from(guestbookEntriesTable)
        .orderBy(desc(guestbookEntriesTable.createdAt));
      res.json(entries);
      return;
    }

    const entries = await db
      .select()
      .from(guestbookEntriesTable)
      .where(eq(guestbookEntriesTable.status, "approved"))
      .orderBy(desc(guestbookEntriesTable.createdAt));
    res.json(entries);
  } catch (err) {
    req.log.error({ err }, "Failed to list guestbook entries");
    res.status(500).json({ error: "Failed to list guestbook entries" });
  }
});

router.post("/guestbook", async (req, res) => {
  const parsed = CreateEntrySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.issues[0]?.message ?? "Invalid request" });
    return;
  }

  try {
    const [entry] = await db
      .insert(guestbookEntriesTable)
      .values({
        authorName: parsed.data.authorName,
        message: parsed.data.message,
        relationship: parsed.data.relationship ?? null,
        isApproved: false,
        status: "pending",
      })
      .returning();
    req.log.info({ id: entry.id, author: entry.authorName }, "Guestbook entry created (pending)");
    res.status(201).json(entry);
  } catch (err) {
    req.log.error({ err }, "Failed to create guestbook entry");
    res.status(500).json({ error: "Failed to create guestbook entry" });
  }
});

router.patch("/guestbook/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!id || isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const parsed = UpdateStatusSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "status must be 'approved' or 'rejected'" });
    return;
  }

  try {
    const isApproved = parsed.data.status === "approved";
    const [entry] = await db
      .update(guestbookEntriesTable)
      .set({ status: parsed.data.status, isApproved })
      .where(eq(guestbookEntriesTable.id, id))
      .returning();
    if (!entry) {
      res.status(404).json({ error: "Entry not found" });
      return;
    }
    req.log.info({ id, status: parsed.data.status }, "Guestbook entry moderated");
    res.json(entry);
  } catch (err) {
    req.log.error({ err }, "Failed to update guestbook entry");
    res.status(500).json({ error: "Failed to update guestbook entry" });
  }
});

router.delete("/guestbook/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!id || isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  try {
    await db.delete(guestbookEntriesTable).where(eq(guestbookEntriesTable.id, id));
    req.log.info({ id }, "Guestbook entry deleted");
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete guestbook entry");
    res.status(500).json({ error: "Failed to delete guestbook entry" });
  }
});

export default router;
