import { Router } from "express";
import { db, timelineEventsTable } from "@workspace/db";
import {
  CreateTimelineEventBody,
  UpdateTimelineEventParams,
  UpdateTimelineEventBody,
  DeleteTimelineEventParams,
} from "@workspace/api-zod";
import { eq, asc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAdmin";

const router = Router();

router.get("/timeline", async (req, res) => {
  try {
    const events = await db.select().from(timelineEventsTable).orderBy(asc(timelineEventsTable.eventDate));
    res.json(events);
  } catch (err) {
    req.log.error({ err }, "Failed to list timeline events");
    res.status(500).json({ error: "Failed to list timeline events" });
  }
});

router.post("/timeline", requireAdmin, async (req, res) => {
  const parsed = CreateTimelineEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  try {
    const [event] = await db.insert(timelineEventsTable).values(parsed.data).returning();
    res.status(201).json(event);
  } catch (err) {
    req.log.error({ err }, "Failed to create timeline event");
    res.status(500).json({ error: "Failed to create timeline event" });
  }
});

router.patch("/timeline/:id", requireAdmin, async (req, res) => {
  const paramParsed = UpdateTimelineEventParams.safeParse({ id: Number(req.params.id) });
  const bodyParsed = UpdateTimelineEventBody.safeParse(req.body);
  if (!paramParsed.success || !bodyParsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  try {
    const [event] = await db.update(timelineEventsTable)
      .set(bodyParsed.data)
      .where(eq(timelineEventsTable.id, paramParsed.data.id))
      .returning();
    if (!event) {
      res.status(404).json({ error: "Timeline event not found" });
      return;
    }
    res.json(event);
  } catch (err) {
    req.log.error({ err }, "Failed to update timeline event");
    res.status(500).json({ error: "Failed to update timeline event" });
  }
});

router.delete("/timeline/:id", requireAdmin, async (req, res) => {
  const parsed = DeleteTimelineEventParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  try {
    await db.delete(timelineEventsTable).where(eq(timelineEventsTable.id, parsed.data.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete timeline event");
    res.status(500).json({ error: "Failed to delete timeline event" });
  }
});

export default router;
