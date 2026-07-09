import { Router } from "express";
import { eq, and } from "drizzle-orm";
import { db, reactionsTable, usersTable } from "@workspace/db";
import { requireAuth, getOrCreateUser } from "./users";

const router = Router();

async function getReactionSummary(repoId: number, myUserId?: number) {
  const reactions = await db.select().from(reactionsTable).where(eq(reactionsTable.repoId, repoId));
  const counts: Record<string, number> = {};
  for (const r of reactions) {
    counts[r.type] = (counts[r.type] || 0) + 1;
  }
  const myReactions = myUserId
    ? reactions.filter((r) => r.userId === myUserId).map((r) => r.type)
    : [];
  return {
    helpful: counts["helpful"] || 0,
    fire: counts["fire"] || 0,
    bookmark: counts["bookmark"] || 0,
    myReactions,
  };
}

router.get("/:id/reactions/summary", async (req: any, res: any) => {
  try {
    const repoId = parseInt(req.params.id);
    let myUser: any = null;
    if (req.clerkUserId) {
      const { usersTable } = await import("@workspace/db");
      const { eq } = await import("drizzle-orm");
      myUser = await db.query.usersTable.findFirst({ where: eq(usersTable.clerkId, req.clerkUserId) });
    }
    res.json(await getReactionSummary(repoId, myUser?.id));
  } catch (err) {
    req.log.error({ err }, "getReactionSummary error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/reactions", requireAuth, async (req: any, res: any) => {
  try {
    const repoId = parseInt(req.params.id);
    const me = await getOrCreateUser(req.clerkUserId);
    const { type } = req.body;

    if (!["helpful", "fire", "bookmark"].includes(type)) {
      return res.status(400).json({ error: "Invalid reaction type" });
    }

    const existing = await db.query.reactionsTable.findFirst({
      where: and(
        eq(reactionsTable.userId, me.id),
        eq(reactionsTable.repoId, repoId),
        eq(reactionsTable.type, type)
      ),
    });

    if (!existing) {
      await db.insert(reactionsTable).values({ userId: me.id, repoId, type });
    }

    res.json(await getReactionSummary(repoId, me.id));
  } catch (err) {
    req.log.error({ err }, "addReaction error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.delete("/:id/reactions/:type", requireAuth, async (req: any, res: any) => {
  try {
    const repoId = parseInt(req.params.id);
    const { type } = req.params;
    const me = await getOrCreateUser(req.clerkUserId);

    await db
      .delete(reactionsTable)
      .where(
        and(
          eq(reactionsTable.userId, me.id),
          eq(reactionsTable.repoId, repoId),
          eq(reactionsTable.type, type)
        )
      );

    res.json(await getReactionSummary(repoId, me.id));
  } catch (err) {
    req.log.error({ err }, "removeReaction error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
