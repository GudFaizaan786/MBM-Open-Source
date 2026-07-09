import { Router } from "express";
import { eq, and, inArray } from "drizzle-orm";
import { db, notificationsTable } from "@workspace/db";
import { requireAuth, getOrCreateUser } from "./users";

const router = Router();

router.get("/", requireAuth, async (req: any, res: any) => {
  try {
    const me = await getOrCreateUser(req.clerkUserId);
    const { unreadOnly } = req.query;

    let notifications;
    if (unreadOnly === "true") {
      notifications = await db
        .select()
        .from(notificationsTable)
        .where(and(eq(notificationsTable.userId, me.id), eq(notificationsTable.isRead, false)))
        .orderBy(notificationsTable.createdAt)
        .limit(50);
    } else {
      notifications = await db
        .select()
        .from(notificationsTable)
        .where(eq(notificationsTable.userId, me.id))
        .orderBy(notificationsTable.createdAt)
        .limit(50);
    }

    res.json(
      notifications.map((n) => ({
        id: n.id,
        type: n.type,
        title: n.title,
        message: n.message,
        link: n.link,
        isRead: n.isRead,
        createdAt: n.createdAt.toISOString(),
      }))
    );
  } catch (err) {
    req.log.error({ err }, "getNotifications error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/read", requireAuth, async (req: any, res: any) => {
  try {
    const me = await getOrCreateUser(req.clerkUserId);
    const { ids } = req.body as { ids: number[] };

    if (!ids || ids.length === 0) {
      await db
        .update(notificationsTable)
        .set({ isRead: true })
        .where(eq(notificationsTable.userId, me.id));
    } else {
      await db
        .update(notificationsTable)
        .set({ isRead: true })
        .where(and(eq(notificationsTable.userId, me.id), inArray(notificationsTable.id, ids)));
    }

    res.json({ ok: true });
  } catch (err) {
    req.log.error({ err }, "markNotificationsRead error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
