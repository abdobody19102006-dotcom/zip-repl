import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const countdownEventsTable = pgTable("countdown_events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  targetDate: timestamp("target_date", { withTimezone: true }).notNull(),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertCountdownEventSchema = createInsertSchema(countdownEventsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertCountdownEvent = z.infer<typeof insertCountdownEventSchema>;
export type CountdownEvent = typeof countdownEventsTable.$inferSelect;
