import { Router } from "express";
import { db, guestbookEntriesTable } from "@workspace/db";
import {
  CreateGuestbookEntryBody,
  DeleteGuestbookEntryParams,
} from "@workspace/api-zod";
import { eq, desc } from "drizzle-orm";

const router = Router();

router.get("/guestbook", async (req, res) => {
  try {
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
      isApproved: true,
    }).returning();
    res.status(201).json(entry);
  } catch (err) {
    req.log.error({ err }, "Failed to create guestbook entry");
    res.status(500).json({ error: "Failed to create guestbook entry" });
  }
});

router.delete("/guestbook/:id", async (req, res) => {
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
