import { pgTable, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { reposTable } from "./repos";

export const starsTable = pgTable("stars", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => usersTable.id),
  repoId: integer("repo_id").notNull().references(() => reposTable.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Star = typeof starsTable.$inferSelect;
