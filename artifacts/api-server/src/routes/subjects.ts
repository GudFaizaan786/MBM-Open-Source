import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { db, subjectsTable } from "@workspace/db";

const router = Router();

router.get("/", async (req: any, res: any) => {
  try {
    const { branch, semester } = req.query;
    let subjects;

    if (branch && semester) {
      subjects = await db
        .select()
        .from(subjectsTable)
        .where(and(eq(subjectsTable.branch, branch), eq(subjectsTable.semester, parseInt(semester))));
    } else if (branch) {
      subjects = await db.select().from(subjectsTable).where(eq(subjectsTable.branch, branch));
    } else if (semester) {
      subjects = await db.select().from(subjectsTable).where(eq(subjectsTable.semester, parseInt(semester)));
    } else {
      subjects = await db.select().from(subjectsTable);
    }

    res.json(
      subjects.map((s) => ({
        id: s.id,
        code: s.code,
        name: s.name,
        branch: s.branch,
        semester: s.semester,
        credits: s.credits,
      }))
    );
  } catch (err) {
    req.log.error({ err }, "listSubjects error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
