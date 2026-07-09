import { pgTable, text, serial, integer, boolean, timestamp, json } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const reposTable = pgTable("repos", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  type: text("type").notNull(), // assignment | note | project | skill
  subject: text("subject"),
  isPublic: boolean("is_public").notNull().default(true),
  ownerId: integer("owner_id").notNull().references(() => usersTable.id),
  starCount: integer("star_count").notNull().default(0),
  contributionCount: integer("contribution_count").notNull().default(0),
  tags: json("tags").$type<string[]>().notNull().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  downloadCount: integer("download_count").notNull().default(0),
  examType: text("exam_type"),
  syllabusYear: integer("syllabus_year"),
  endorsedByFaculty: boolean("endorsed_by_faculty").notNull().default(false),
});

export const insertRepoSchema = createInsertSchema(reposTable).omit({ id: true, createdAt: true, updatedAt: true, starCount: true, contributionCount: true });
export type InsertRepo = z.infer<typeof insertRepoSchema>;
export type Repo = typeof reposTable.$inferSelect;
