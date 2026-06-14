import { Router } from "express";
import { db, galleryItemsTable } from "@workspace/db";
import {
  ListGalleryItemsQueryParams,
  CreateGalleryItemBody,
  DeleteGalleryItemParams,
} from "@workspace/api-zod";
import { eq, desc } from "drizzle-orm";
import { requireAdmin } from "../middlewares/requireAdmin";

const router = Router();

router.get("/gallery", async (req, res) => {
  const parsed = ListGalleryItemsQueryParams.safeParse(req.query);
  const type = parsed.success ? parsed.data.type : undefined;

  try {
    let items;
    if (type) {
      items = await db.select().from(galleryItemsTable)
        .where(eq(galleryItemsTable.mediaType, type))
        .orderBy(desc(galleryItemsTable.createdAt));
    } else {
      items = await db.select().from(galleryItemsTable).orderBy(desc(galleryItemsTable.createdAt));
    }
    res.json(items);
  } catch (err) {
    req.log.error({ err }, "Failed to list gallery items");
    res.status(500).json({ error: "Failed to list gallery items" });
  }
});

router.post("/gallery", requireAdmin, async (req, res) => {
  const parsed = CreateGalleryItemBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  try {
    const [item] = await db.insert(galleryItemsTable).values(parsed.data).returning();
    res.status(201).json(item);
  } catch (err) {
    req.log.error({ err }, "Failed to create gallery item");
    res.status(500).json({ error: "Failed to create gallery item" });
  }
});

router.patch("/gallery/:id", requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!id) { res.status(400).json({ error: "Invalid id" }); return; }
  try {
    const [item] = await db.update(galleryItemsTable)
      .set({ ...(req.body as object) })
      .where(eq(galleryItemsTable.id, id))
      .returning();
    if (!item) { res.status(404).json({ error: "Gallery item not found" }); return; }
    res.json(item);
  } catch (err) {
    req.log.error({ err }, "Failed to update gallery item");
    res.status(500).json({ error: "Failed to update gallery item" });
  }
});

router.delete("/gallery/:id", requireAdmin, async (req, res) => {
  const parsed = DeleteGalleryItemParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  try {
    await db.delete(galleryItemsTable).where(eq(galleryItemsTable.id, parsed.data.id));
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "Failed to delete gallery item");
    res.status(500).json({ error: "Failed to delete gallery item" });
  }
});

export default router;
