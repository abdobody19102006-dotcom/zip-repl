import { Router } from "express";
import { db } from "@workspace/db";
import {
  memoriesTable,
  timelineEventsTable,
  galleryItemsTable,
  guestbookEntriesTable,
  achievementsTable,
  videosTable,
  voiceNotesTable,
} from "@workspace/db";
import { sql } from "drizzle-orm";

const router = Router();

router.get("/stats", async (req, res) => {
  try {
    const [
      memoriesResult,
      timelineResult,
      galleryResult,
      guestbookResult,
      achievementsResult,
      videosResult,
      voiceNotesResult,
    ] = await Promise.all([
      db.select({ count: sql<number>`count(*)::int` }).from(memoriesTable),
      db.select({ count: sql<number>`count(*)::int` }).from(timelineEventsTable),
      db.select({ count: sql<number>`count(*)::int` }).from(galleryItemsTable),
      db.select({ count: sql<number>`count(*)::int` }).from(guestbookEntriesTable),
      db.select({ count: sql<number>`count(*)::int` }).from(achievementsTable),
      db.select({ count: sql<number>`count(*)::int` }).from(videosTable),
      db.select({ count: sql<number>`count(*)::int` }).from(voiceNotesTable),
    ]);

    res.json({
      memoriesCount: memoriesResult[0]?.count ?? 0,
      timelineEventsCount: timelineResult[0]?.count ?? 0,
      galleryItemsCount: galleryResult[0]?.count ?? 0,
      guestbookEntriesCount: guestbookResult[0]?.count ?? 0,
      achievementsCount: achievementsResult[0]?.count ?? 0,
      videosCount: videosResult[0]?.count ?? 0,
      voiceNotesCount: voiceNotesResult[0]?.count ?? 0,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get stats");
    res.status(500).json({ error: "Failed to get stats" });
  }
});

export default router;
