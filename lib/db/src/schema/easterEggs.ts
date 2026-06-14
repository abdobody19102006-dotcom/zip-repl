import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const easterEggsTable = pgTable("easter_eggs", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  triggerCode: text("trigger_code").notNull().unique(),
  content: text("content").notNull(),
  contentType: text("content_type").notNull().default("text"), // 'text' | 'image' | 'video'
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertEasterEggSchema = createInsertSchema(easterEggsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertEasterEgg = z.infer<typeof insertEasterEggSchema>;
export type EasterEgg = typeof easterEggsTable.$inferSelect;
