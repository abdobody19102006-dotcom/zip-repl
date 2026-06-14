import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const timeCapsuleTable = pgTable("time_capsule", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  contentType: text("content_type").notNull().default("text"),
  unlockDate: timestamp("unlock_date", { withTimezone: true }).notNull(),
  previewHint: text("preview_hint"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertTimeCapsuleSchema = createInsertSchema(timeCapsuleTable).omit({ id: true, createdAt: true });
export type InsertTimeCapsule = z.infer<typeof insertTimeCapsuleSchema>;
export type TimeCapsule = typeof timeCapsuleTable.$inferSelect;
