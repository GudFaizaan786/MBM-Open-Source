import { Router } from "express";
import { getAuth } from "@clerk/express";
import { eq, desc, gt, sql } from "drizzle-orm";
import { db, usersTable, reposTable, starsTable, reactionsTable } from "@workspace/db";
import { logger } from "../lib/logger";

const router = Router();

const requireAuth = (req: any, res: any, next: any) => {
  const auth = getAuth(req);
  const userId = auth?.sessionClaims?.userId || auth?.userId;
  if (!userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  req.clerkUserId = userId;
  next();
};

async function getOrCreateUser(clerkId: string, clerkData?: { email?: string; firstName?: string; lastName?: string; imageUrl?: string }) {
  let user = await db.query.usersTable.findFirst({ where: eq(usersTable.clerkId, clerkId) });
  if (!user) {
    const base = clerkData?.email?.split("@")[0] || clerkId.slice(0, 8);
    const displayName = clerkData?.firstName
      ? `${clerkData.firstName}${clerkData.lastName ? " " + clerkData.lastName : ""}`
      : base;
    const username = base.toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 20) + Math.floor(Math.random() * 900 + 100);
    const [created] = await db
      .insert(usersTable)
      .values({ clerkId, username, displayName, avatarUrl: clerkData?.imageUrl })
      .returning();
    user = created;
  }
  return user;
}

router.get("/me", requireAuth, async (req: any, res: any) => {
  try {
    const user = await getOrCreateUser(req.clerkUserId);
    res.json({
      id: user.id,
      clerkId: user.clerkId,
      username: user.username,
      displayName: user.displayName,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      branch: user.branch,
      year: user.year,
      totalContributions: user.totalContributions,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      createdAt: user.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "getMe error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/me", requireAuth, async (req: any, res: any) => {
  try {
    const user = await getOrCreateUser(req.clerkUserId);
    const { username, displayName, bio, branch, year, batchYear, section, collegeEmail, shareableCardEnabled } = req.body;

    if (collegeEmail) {
      if (!collegeEmail.endsWith("@mbm.ac.in") && !collegeEmail.endsWith("@mits.ac.in")) {
        return res.status(400).json({ error: "College email must end in @mbm.ac.in or @mits.ac.in" });
      }
    }

    const emailChanged = collegeEmail !== undefined && collegeEmail !== user.collegeEmail;

    const [updated] = await db
      .update(usersTable)
      .set({
        username,
        displayName,
        bio,
        branch,
        year,
        ...(batchYear !== undefined ? { batchYear } : {}),
        ...(section !== undefined ? { section } : {}),
        ...(collegeEmail !== undefined ? { collegeEmail, ...(emailChanged ? { emailVerified: false } : {}) } : {}),
        ...(shareableCardEnabled !== undefined ? { shareableCardEnabled } : {}),
        updatedAt: new Date(),
      })
      .where(eq(usersTable.id, user.id))
      .returning();

    res.json({
      id: updated.id,
      clerkId: updated.clerkId,
      username: updated.username,
      displayName: updated.displayName,
      bio: updated.bio,
      avatarUrl: updated.avatarUrl,
      branch: updated.branch,
      year: updated.year,
      batchYear: updated.batchYear,
      section: updated.section,
      collegeEmail: updated.collegeEmail,
      emailVerified: updated.emailVerified,
      shareableCardEnabled: updated.shareableCardEnabled,
      totalContributions: updated.totalContributions,
      currentStreak: updated.currentStreak,
      longestStreak: updated.longestStreak,
      createdAt: updated.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "updateMe error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:username", async (req: any, res: any) => {
  try {
    const { username } = req.params;
    const user = await db.query.usersTable.findFirst({ where: eq(usersTable.username, username) });
    if (!user) return res.status(404).json({ error: "User not found" });

    const repos = await db.query.reposTable.findMany({
      where: eq(reposTable.ownerId, user.id),
      orderBy: [desc(reposTable.updatedAt)],
    });

    res.json({
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      bio: user.bio,
      avatarUrl: user.avatarUrl,
      branch: user.branch,
      year: user.year,
      totalContributions: user.totalContributions,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      batchYear: user.batchYear,
      section: user.section,
      emailVerified: user.emailVerified,
      createdAt: user.createdAt.toISOString(),
      repos: repos.map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        type: r.type,
        subject: r.subject,
        isPublic: r.isPublic,
        ownerId: r.ownerId,
        ownerUsername: user.username,
        ownerDisplayName: user.displayName,
        ownerAvatarUrl: user.avatarUrl,
        starCount: r.starCount,
        contributionCount: r.contributionCount,
        isStarredByMe: false,
        tags: r.tags,
        createdAt: r.createdAt.toISOString(),
        updatedAt: r.updatedAt.toISOString(),
      })),
    });
  } catch (err) {
    req.log.error({ err }, "getUserByUsername error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:username/repos", async (req: any, res: any) => {
  try {
    const { username } = req.params;
    const user = await db.query.usersTable.findFirst({ where: eq(usersTable.username, username) });
    if (!user) return res.status(404).json({ error: "User not found" });

    const repos = await db.query.reposTable.findMany({
      where: eq(reposTable.ownerId, user.id),
      orderBy: [desc(reposTable.updatedAt)],
    });

    res.json(repos.map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      type: r.type,
      subject: r.subject,
      isPublic: r.isPublic,
      ownerId: r.ownerId,
      ownerUsername: user.username,
      ownerDisplayName: user.displayName,
      ownerAvatarUrl: user.avatarUrl,
      starCount: r.starCount,
      contributionCount: r.contributionCount,
      isStarredByMe: false,
      tags: r.tags,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "getUserRepos error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:username/contributions", async (req: any, res: any) => {
  try {
    const { username } = req.params;
    const user = await db.query.usersTable.findFirst({ where: eq(usersTable.username, username) });
    if (!user) return res.status(404).json({ error: "User not found" });

    const { contributionsTable } = await import("@workspace/db");
    const { gte } = await import("drizzle-orm");

    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
    const startDate = oneYearAgo.toISOString().split("T")[0];

    const contributions = await db
      .select()
      .from(contributionsTable)
      .where(
        eq(contributionsTable.userId, user.id),
      )
      .orderBy(contributionsTable.date);

    const contribMap: Record<string, number> = {};
    for (const c of contributions) {
      contribMap[c.date] = (contribMap[c.date] || 0) + c.count;
    }

    // Build 52 weeks of data
    const weeks: { days: { date: string; count: number; level: number }[] }[] = [];
    const now = new Date();
    const end = new Date(now);
    end.setDate(end.getDate() - end.getDay()); // start of current week (Sunday)
    const start = new Date(end);
    start.setDate(start.getDate() - 52 * 7 + 1);

    let current = new Date(start);
    let week: { date: string; count: number; level: number }[] = [];

    while (current <= now) {
      const dateStr = current.toISOString().split("T")[0];
      const count = contribMap[dateStr] || 0;
      const level = count === 0 ? 0 : count <= 2 ? 1 : count <= 5 ? 2 : count <= 9 ? 3 : 4;
      week.push({ date: dateStr, count, level });

      if (week.length === 7) {
        weeks.push({ days: week });
        week = [];
      }
      current.setDate(current.getDate() + 1);
    }
    if (week.length > 0) weeks.push({ days: week });

    res.json({
      weeks,
      totalContributions: user.totalContributions,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
    });
  } catch (err) {
    req.log.error({ err }, "getUserContributions error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/me/card", requireAuth, async (req: any, res: any) => {
  try {
    const user = await getOrCreateUser(req.clerkUserId);

    const higherRankCount = await db
      .select({ count: sql<number>`count(*)` })
      .from(usersTable)
      .where(gt(usersTable.totalContributions, user.totalContributions));
    const rank = Number(higherRankCount[0]?.count ?? 0) + 1;

    const repos = await db.select().from(reposTable).where(eq(reposTable.ownerId, user.id));
    const subjectCounts: Record<string, number> = {};
    for (const r of repos) {
      if (r.subject) subjectCounts[r.subject] = (subjectCounts[r.subject] || 0) + 1;
    }
    const topSubjects = Object.entries(subjectCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([s]) => s);

    res.json({
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      branch: user.branch,
      year: user.year,
      totalContributions: user.totalContributions,
      currentStreak: user.currentStreak,
      longestStreak: user.longestStreak,
      rank,
      topSubjects,
    });
  } catch (err) {
    req.log.error({ err }, "getShareableCard error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:username/stats", async (req: any, res: any) => {
  try {
    const { username } = req.params;
    const user = await db.query.usersTable.findFirst({ where: eq(usersTable.username, username) });
    if (!user) return res.status(404).json({ error: "User not found" });

    const repos = await db.select({ id: reposTable.id }).from(reposTable).where(eq(reposTable.ownerId, user.id));
    const repoIds = repos.map((r) => r.id);

    let helpfulCount = 0;
    if (repoIds.length > 0) {
      const result = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(reactionsTable)
        .where(sql`${reactionsTable.repoId} = ANY(ARRAY[${sql.join(repoIds.map((id) => sql`${id}`), sql`, `)}]) AND ${reactionsTable.type} = 'helpful'`);
      helpfulCount = Number(result[0]?.count ?? 0);
    }

    res.json({ helpfulCount });
  } catch (err) {
    req.log.error({ err }, "getUserStats error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export { requireAuth, getOrCreateUser };
export default router;
