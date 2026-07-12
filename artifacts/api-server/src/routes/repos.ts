import { Router } from "express";
import { eq, desc, and, sql } from "drizzle-orm";
import { db, reposTable, usersTable, starsTable, repoFilesTable, contributionsTable, activityTable } from "@workspace/db";
import { requireAuth, getOrCreateUser } from "./users";

const router = Router();

async function enrichRepo(r: any, owner: any, myUserId?: number) {
  let isStarredByMe = false;
  if (myUserId) {
    const star = await db.query.starsTable.findFirst({
      where: and(eq(starsTable.userId, myUserId), eq(starsTable.repoId, r.id)),
    });
    isStarredByMe = !!star;
  }
  return {
    id: r.id,
    name: r.name,
    description: r.description,
    type: r.type,
    subject: r.subject,
    isPublic: r.isPublic,
    ownerId: r.ownerId,
    ownerUsername: owner.username,
    ownerDisplayName: owner.displayName,
    ownerAvatarUrl: owner.avatarUrl,
    starCount: r.starCount,
    contributionCount: r.contributionCount,
    isStarredByMe,
    tags: r.tags,
    createdAt: r.createdAt.toISOString(),
    updatedAt: r.updatedAt.toISOString(),
  };
}

router.get("/", async (req: any, res: any) => {
  try {
    const { type, search, subject } = req.query;
    const conditions: any[] = [eq(reposTable.isPublic, true)];
    if (type) conditions.push(eq(reposTable.type, type));
    if (subject) conditions.push(eq(reposTable.subject, subject));
    if (search) {
      conditions.push(
        sql`to_tsvector('english', ${reposTable.name} || ' ' || COALESCE(${reposTable.description}, '') || ' ' || COALESCE(${reposTable.subject}, '')) @@ plainto_tsquery('english', ${search})`
      );
    }

    const repos = await db
      .select()
      .from(reposTable)
      .where(and(...conditions))
      .orderBy(desc(reposTable.updatedAt))
      .limit(50);

    const auth = req.auth;
    let myUser: any = null;
    const clerkId = req.clerkUserId;
    if (clerkId) {
      myUser = await db.query.usersTable.findFirst({ where: eq(usersTable.clerkId, clerkId) });
    }

    const results = await Promise.all(
      repos.map(async (r) => {
        const owner = await db.query.usersTable.findFirst({ where: eq(usersTable.id, r.ownerId) });
        return enrichRepo(r, owner, myUser?.id);
      })
    );

    res.json(results);
  } catch (err) {
    req.log.error({ err }, "listRepos error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", requireAuth, async (req: any, res: any) => {
  try {
    const me = await getOrCreateUser(req.clerkUserId);
    const { name, description, type, subject, isPublic, tags } = req.body;

    const [repo] = await db
      .insert(reposTable)
      .values({
        name,
        description,
        type,
        subject,
        isPublic: isPublic ?? true,
        ownerId: me.id,
        tags: tags ?? [],
      })
      .returning();

    await db.insert(activityTable).values({ type: "create_repo", userId: me.id, repoId: repo.id });

    // Record contribution
    const today = new Date().toISOString().split("T")[0];
    await db.insert(contributionsTable).values({ userId: me.id, repoId: repo.id, date: today, count: 1 });
    await updateStreak(me.id, today);

    res.status(201).json(await enrichRepo(repo, me, me.id));
  } catch (err) {
    req.log.error({ err }, "createRepo error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req: any, res: any) => {
  try {
    const id = parseInt(req.params.id);
    const repo = await db.query.reposTable.findFirst({ where: eq(reposTable.id, id) });
    if (!repo) return res.status(404).json({ error: "Repo not found" });

    const owner = await db.query.usersTable.findFirst({ where: eq(usersTable.id, repo.ownerId) });
    let myUser: any = null;
    if (req.clerkUserId) {
      myUser = await db.query.usersTable.findFirst({ where: eq(usersTable.clerkId, req.clerkUserId) });
    }

    res.json(await enrichRepo(repo, owner, myUser?.id));
  } catch (err) {
    req.log.error({ err }, "getRepo error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.patch("/:id", requireAuth, async (req: any, res: any) => {
  try {
    const id = parseInt(req.params.id);
    const me = await getOrCreateUser(req.clerkUserId);
    const repo = await db.query.reposTable.findFirst({ where: eq(reposTable.id, id) });
    if (!repo) return res.status(404).json({ error: "Repo not found" });
    if (repo.ownerId !== me.id) return res.status(403).json({ error: "Forbidden" });

    const { name, description, type, subject, isPublic, tags } = req.body;
    const [updated] = await db
      .update(reposTable)
      .set({ name, description, type, subject, isPublic, tags, updatedAt: new Date() })
      .where(eq(reposTable.id, id))
      .returning();

    res.json(await enrichRepo(updated, me, me.id));
  } catch (err) {
    req.log.error({ err }, "updateRepo error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id", requireAuth, async (req: any, res: any) => {
  try {
    const id = parseInt(req.params.id);
    const me = await getOrCreateUser(req.clerkUserId);
    const repo = await db.query.reposTable.findFirst({ where: eq(reposTable.id, id) });
    if (!repo) return res.status(404).json({ error: "Repo not found" });
    if (repo.ownerId !== me.id) return res.status(403).json({ error: "Forbidden" });

    await db.delete(starsTable).where(eq(starsTable.repoId, id));
    await db.delete(repoFilesTable).where(eq(repoFilesTable.repoId, id));
    await db.delete(contributionsTable).where(eq(contributionsTable.repoId, id));
    await db.delete(activityTable).where(eq(activityTable.repoId, id));
    await db.delete(reposTable).where(eq(reposTable.id, id));

    res.status(204).send();
  } catch (err) {
    req.log.error({ err }, "deleteRepo error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/star", requireAuth, async (req: any, res: any) => {
  try {
    const id = parseInt(req.params.id);
    const me = await getOrCreateUser(req.clerkUserId);

    const existing = await db.query.starsTable.findFirst({
      where: and(eq(starsTable.userId, me.id), eq(starsTable.repoId, id)),
    });

    if (!existing) {
      await db.insert(starsTable).values({ userId: me.id, repoId: id });
      await db.update(reposTable).set({ starCount: sql`${reposTable.starCount} + 1` }).where(eq(reposTable.id, id));
      await db.insert(activityTable).values({ type: "star", userId: me.id, repoId: id });

      const repo = await db.query.reposTable.findFirst({ where: eq(reposTable.id, id) });
      if (repo && repo.ownerId !== me.id) {
        const { notificationsTable } = await import("@workspace/db");
        await db.insert(notificationsTable).values({
          userId: repo.ownerId,
          type: "star",
          title: `${me.displayName} starred your repo`,
          message: `Your repository "${repo.name}" was starred`,
          link: `/repo/${repo.id}`,
        });
      }
    }

    const repo = await db.query.reposTable.findFirst({ where: eq(reposTable.id, id) });
    res.json({ starCount: repo?.starCount ?? 0, isStarred: true });
  } catch (err) {
    req.log.error({ err }, "starRepo error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id/star", requireAuth, async (req: any, res: any) => {
  try {
    const id = parseInt(req.params.id);
    const me = await getOrCreateUser(req.clerkUserId);

    await db.delete(starsTable).where(and(eq(starsTable.userId, me.id), eq(starsTable.repoId, id)));
    await db.update(reposTable).set({ starCount: sql`GREATEST(${reposTable.starCount} - 1, 0)` }).where(eq(reposTable.id, id));

    const repo = await db.query.reposTable.findFirst({ where: eq(reposTable.id, id) });
    res.json({ starCount: repo?.starCount ?? 0, isStarred: false });
  } catch (err) {
    req.log.error({ err }, "unstarRepo error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id/files", async (req: any, res: any) => {
  try {
    const id = parseInt(req.params.id);
    const files = await db.query.repoFilesTable.findMany({
      where: eq(repoFilesTable.repoId, id),
      orderBy: [desc(repoFilesTable.createdAt)],
    });
    res.json(files.map((f) => ({
      id: f.id,
      repoId: f.repoId,
      name: f.name,
      content: f.content,
      size: f.size,
      createdAt: f.createdAt.toISOString(),
    })));
  } catch (err) {
    req.log.error({ err }, "listFiles error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/files", requireAuth, async (req: any, res: any) => {
  try {
    const repoId = parseInt(req.params.id);
    const me = await getOrCreateUser(req.clerkUserId);
    const { name, content } = req.body;
    const size = content ? Buffer.byteLength(content, "utf8") : 0;

    const [file] = await db.insert(repoFilesTable).values({ repoId, name, content, size }).returning();

    await db.update(reposTable).set({ contributionCount: sql`${reposTable.contributionCount} + 1`, updatedAt: new Date() }).where(eq(reposTable.id, repoId));
    await db.insert(activityTable).values({ type: "upload", userId: me.id, repoId });

    const today = new Date().toISOString().split("T")[0];
    await db.insert(contributionsTable).values({ userId: me.id, repoId, date: today, count: 1 });
    await updateStreak(me.id, today);

    res.status(201).json({
      id: file.id,
      repoId: file.repoId,
      name: file.name,
      content: file.content,
      size: file.size,
      createdAt: file.createdAt.toISOString(),
    });
  } catch (err) {
    req.log.error({ err }, "uploadFile error");
    res.status(500).json({ error: "Internal server error" });
  }
});

async function updateStreak(userId: number, today: string) {
  const user = await db.query.usersTable.findFirst({ where: eq(usersTable.id, userId) });
  if (!user) return;

  const lastDate = user.lastContributionDate;
  let currentStreak = user.currentStreak;

  if (lastDate === today) {
    // Already contributed today, just increment total
    await db.update(usersTable).set({
      totalContributions: sql`${usersTable.totalContributions} + 1`,
      updatedAt: new Date(),
    }).where(eq(usersTable.id, userId));
    return;
  }

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split("T")[0];

  if (lastDate === yesterdayStr) {
    currentStreak += 1;
  } else if (lastDate !== today) {
    currentStreak = 1;
  }

  const longestStreak = Math.max(currentStreak, user.longestStreak);

  await db.update(usersTable).set({
    totalContributions: sql`${usersTable.totalContributions} + 1`,
    currentStreak,
    longestStreak,
    lastContributionDate: today,
    updatedAt: new Date(),
  }).where(eq(usersTable.id, userId));
}

export default router;
