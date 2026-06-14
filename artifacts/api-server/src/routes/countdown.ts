import { Router } from "express";
import { db, countdownEventsTable } from "@workspace/db";
import {
  CreateCountdownEventBody,
  DeleteCountdownEventParams,
} from "@workspace/api-zod";
import { eq, asc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAdmin";

const router = Router();

router.get("/countdown", async (req, res) => {
  try {
    const events = await db.select().from(countdownEventsTable)
      .where(eq(countdownEventsTable.isActive, true))
      .orderBy(asc(countdownEventsTable.targetDate));
    res.json(events);
  } catch (err) {
    req.log.error({ err }, "Failed to list countdown events");
    res.status(500).json({ error: "Failed to list countdown events" });
  }
});

router.post("/countdown", requireAdmin, async (req, res) => {
  const parsed = CreateCountdownEventBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  try {
    const [event] = await db.insert(countdownEventsTable).values({
      ...parsed.data,
      targetDate: new Date(parsed.data.targetDate),
    }).returning();
    res.status(201).json(event);
  } catch (err) {
    req.log.error({ err }, "Failed to create countdown event");
    res.status(500).json({ error: "Failed to create countdown event" });
  }
});

router.delete("/countdown/:id", requireAdmin, async (req, res) => {
  const parsed = DeleteCountdownEventParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  try {
    await db.delete(countdownEventsTable).where(eq(countdownEventsTable.id, parsed.data.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete countdown event");
    res.status(500).json({ error: "Failed to delete countdown event" });
  }
});

export default router;
