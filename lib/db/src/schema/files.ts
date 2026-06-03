import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { reposTable } from "./repos";

export const repoFilesTable = pgTable("repo_files", {
  id: serial("id").primaryKey(),
  repoId: integer("repo_id").notNull().references(() => reposTable.id),
  name: text("name").notNull(),
  content: text("content"),
  size: integer("size").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertRepoFileSchema = createInsertSchema(repoFilesTable).omit({ id: true, createdAt: true });
export type InsertRepoFile = z.infer<typeof insertRepoFileSchema>;
export type RepoFile = typeof repoFilesTable.$inferSelect;
