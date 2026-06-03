import { Router } from "express";
import { eq, sql } from "drizzle-orm";
import { db, contributionsTable, reposTable, activityTable, usersTable } from "@workspace/db";
import { requireAuth, getOrCreateUser } from "./users";

const router = Router();

router.post("/", requireAuth, async (req: any, res: any) => {
  try {
    const me = await getOrCreateUser(req.clerkUserId);
    const { repoId, count = 1 } = req.body;
    const today = new Date().toISOString().split("T")[0];

    const [contribution] = await db
      .insert(contributionsTable)
      .values({ userId: me.id, repoId, date: today, count })
      .returning();

    await db.update(reposTable).set({ contributionCount: sql`${reposTable.contributionCount} + 1`, updatedAt: new Date() }).where(eq(reposTable.id, repoId));
    await db.insert(activityTable).values({ type: "upload", userId: me.id, repoId });

    // Update streak
    const user = await db.query.usersTable.findFirst({ where: eq(usersTable.id, me.id) });
    if (user) {
      const lastDate = user.lastContributionDate;
      let currentStreak = user.currentStreak;
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStr = yesterday.toISOString().split("T")[0];

      if (lastDate !== today) {
        if (lastDate === yesterdayStr) {
          currentStreak += 1;
        } else {
          currentStreak = 1;
        }
        const longestStreak = Math.max(currentStreak, user.longestStreak);
        await db.update(usersTable).set({
          totalContributions: sql`${usersTable.totalContributions} + ${count}`,
          currentStreak,
          longestStreak,
          lastContributionDate: today,
          updatedAt: new Date(),
        }).where(eq(usersTable.id, me.id));
      } else {
        await db.update(usersTable).set({
          totalContributions: sql`${usersTable.totalContributions} + ${count}`,
          updatedAt: new Date(),
        }).where(eq(usersTable.id, me.id));
      }
    }

    res.status(201).json({
      id: contribution.id,
      userId: contribution.userId,
      repoId: contribution.repoId,
      date: contribution.date,
      count: contribution.count,
    });
  } catch (err) {
    req.log.error({ err }, "createContribution error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
