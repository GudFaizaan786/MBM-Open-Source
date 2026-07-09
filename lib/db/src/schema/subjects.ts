import { pgTable, text, serial, integer } from "drizzle-orm/pg-core";

export const subjectsTable = pgTable("subjects", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  name: text("name").notNull(),
  branch: text("branch").notNull(),
  semester: integer("semester"),
  credits: integer("credits"),
});

export type Subject = typeof subjectsTable.$inferSelect;
