import { Router } from "express";
import { eq, desc, sql } from "drizzle-orm";
import { db, usersTable, reposTable, activityTable } from "@workspace/db";

const router = Router();

router.get("/summary", async (req: any, res: any) => {
  try {
    const [userCount] = await db.select({ count: sql<number>`count(*)` }).from(usersTable);
    const [repoCount] = await db.select({ count: sql<number>`count(*)` }).from(reposTable);
    const totalContributions = await db.select({ sum: sql<number>`sum(total_contributions)` }).from(usersTable);

    const typeCounts = await db
      .select({ type: reposTable.type, count: sql<number>`count(*)` })
      .from(reposTable)
      .groupBy(reposTable.type);

    const byType: Record<string, number> = { assignment: 0, note: 0, project: 0, skill: 0 };
    for (const tc of typeCounts) {
      byType[tc.type] = Number(tc.count);
    }

    res.json({
      totalUsers: Number(userCount.count),
      totalRepos: Number(repoCount.count),
      totalContributions: Number(totalContributions[0]?.sum ?? 0),
      byType,
    });
  } catch (err) {
    req.log.error({ err }, "getDashboardSummary error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/recent", async (req: any, res: any) => {
  try {
    const activities = await db
      .select()
      .from(activityTable)
      .orderBy(desc(activityTable.createdAt))
      .limit(20);

    const enriched = await Promise.all(
      activities.map(async (a) => {
        const user = await db.query.usersTable.findFirst({ where: eq(usersTable.id, a.userId) });
        const repo = await db.query.reposTable.findFirst({ where: eq(reposTable.id, a.repoId) });
        return {
          id: a.id,
          type: a.type,
          userId: a.userId,
          username: user?.username ?? "unknown",
          displayName: user?.displayName ?? "Unknown",
          avatarUrl: user?.avatarUrl ?? null,
          repoId: a.repoId,
          repoName: repo?.name ?? "unknown",
          repoType: repo?.type ?? "project",
          createdAt: a.createdAt.toISOString(),
        };
      })
    );

    res.json(enriched);
  } catch (err) {
    req.log.error({ err }, "getRecentActivity error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/trending", async (req: any, res: any) => {
  try {
    const repos = await db
      .select()
      .from(reposTable)
      .where(eq(reposTable.isPublic, true))
      .orderBy(desc(reposTable.starCount), desc(reposTable.contributionCount))
      .limit(10);

    const enriched = await Promise.all(
      repos.map(async (r) => {
        const owner = await db.query.usersTable.findFirst({ where: eq(usersTable.id, r.ownerId) });
        return {
          id: r.id,
          name: r.name,
          description: r.description,
          type: r.type,
          subject: r.subject,
          isPublic: r.isPublic,
          ownerId: r.ownerId,
          ownerUsername: owner?.username ?? "unknown",
          ownerDisplayName: owner?.displayName ?? "Unknown",
          ownerAvatarUrl: owner?.avatarUrl ?? null,
          starCount: r.starCount,
          contributionCount: r.contributionCount,
          isStarredByMe: false,
          tags: r.tags,
          createdAt: r.createdAt.toISOString(),
          updatedAt: r.updatedAt.toISOString(),
        };
      })
    );

    res.json(enriched);
  } catch (err) {
    req.log.error({ err }, "getTrendingRepos error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
