import { Router } from "express";
import { db, voiceNotesTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAdmin";
import { z } from "zod";

const router = Router();

const CreateVoiceNoteBody = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  audioUrl: z.string().min(1),
  durationSeconds: z.number().optional(),
  transcription: z.string().optional(),
});

router.get("/voice-notes", async (req, res) => {
  try {
    const items = await db.select().from(voiceNotesTable).orderBy(desc(voiceNotesTable.createdAt));
    res.json(items);
  } catch (err) {
    req.log.error({ err }, "Failed to list voice notes");
    res.status(500).json({ error: "Failed to list voice notes" });
  }
});

router.post("/voice-notes", requireAdmin, async (req, res) => {
  const parsed = CreateVoiceNoteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  try {
    const [item] = await db.insert(voiceNotesTable).values(parsed.data).returning();
    res.status(201).json(item);
  } catch (err) {
    req.log.error({ err }, "Failed to create voice note");
    res.status(500).json({ error: "Failed to create voice note" });
  }
});

router.delete("/voice-notes/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    await db.delete(voiceNotesTable).where(eq(voiceNotesTable.id, id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete voice note");
    res.status(500).json({ error: "Failed to delete voice note" });
  }
});

export default router;
