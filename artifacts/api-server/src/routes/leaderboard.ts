import { Router } from "express";
import { eq, desc, gte, sql } from "drizzle-orm";
import { db, usersTable, reposTable, contributionsTable } from "@workspace/db";

const router = Router();

router.get("/", async (req: any, res: any) => {
  try {
    const { period = "alltime" } = req.query;

    let users;

    if (period === "alltime") {
      users = await db
        .select()
        .from(usersTable)
        .orderBy(desc(usersTable.totalContributions))
        .limit(50);
    } else {
      const days = period === "week" ? 7 : 30;
      const since = new Date();
      since.setDate(since.getDate() - days);
      const sinceStr = since.toISOString().split("T")[0];

      const results = await db
        .select({
          userId: contributionsTable.userId,
          total: sql<number>`sum(${contributionsTable.count})`.as("total"),
        })
        .from(contributionsTable)
        .where(gte(contributionsTable.date, sinceStr))
        .groupBy(contributionsTable.userId)
        .orderBy(desc(sql`total`))
        .limit(50);

      users = await Promise.all(
        results.map(async (r) => {
          const u = await db.query.usersTable.findFirst({ where: eq(usersTable.id, r.userId) });
          return u ? { ...u, totalContributions: r.total } : null;
        })
      ).then((arr) => arr.filter(Boolean));
    }

    const withRepoCounts = await Promise.all(
      (users as any[]).map(async (u: any, idx: number) => {
        const repoCount = await db
          .select({ count: sql<number>`count(*)` })
          .from(reposTable)
          .where(eq(reposTable.ownerId, u.id));
        return {
          rank: idx + 1,
          userId: u.id,
          username: u.username,
          displayName: u.displayName,
          avatarUrl: u.avatarUrl,
          branch: u.branch,
          totalContributions: u.totalContributions,
          currentStreak: u.currentStreak,
          repoCount: Number(repoCount[0]?.count ?? 0),
        };
      })
    );

    res.json(withRepoCounts);
  } catch (err) {
    req.log.error({ err }, "getLeaderboard error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
