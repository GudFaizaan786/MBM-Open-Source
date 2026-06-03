import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { reposTable } from "./repos";

export const activityTable = pgTable("activity", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // upload | star | create_repo
  userId: integer("user_id").notNull().references(() => usersTable.id),
  repoId: integer("repo_id").notNull().references(() => reposTable.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Activity = typeof activityTable.$inferSelect;
