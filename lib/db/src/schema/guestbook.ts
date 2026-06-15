import { pgTable, text, serial, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const guestbookEntriesTable = pgTable("guestbook_entries", {
  id: serial("id").primaryKey(),
  authorName: text("author_name").notNull(),
  message: text("message").notNull(),
  relationship: text("relationship"),
  isApproved: boolean("is_approved").notNull().default(false),
  status: text("status").notNull().default("pending"), // "pending" | "approved" | "rejected"
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertGuestbookEntrySchema = createInsertSchema(guestbookEntriesTable).omit({
  id: true, createdAt: true, isApproved: true, status: true,
});
export type InsertGuestbookEntry = z.infer<typeof insertGuestbookEntrySchema>;
export type GuestbookEntry = typeof guestbookEntriesTable.$inferSelect;
