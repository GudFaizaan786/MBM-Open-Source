import { Router } from "express";
import { eq, and, sql } from "drizzle-orm";
import { db, studyGroupsTable, groupMembersTable, usersTable } from "@workspace/db";
import { requireAuth, getOrCreateUser } from "./users";

const router = Router();

function generateInviteCode(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

async function enrichGroup(group: any, myUserId?: number) {
  const memberCount = await db
    .select({ count: sql<number>`count(*)` })
    .from(groupMembersTable)
    .where(eq(groupMembersTable.groupId, group.id));

  let isMember = false;
  if (myUserId) {
    const membership = await db.query.groupMembersTable.findFirst({
      where: and(eq(groupMembersTable.groupId, group.id), eq(groupMembersTable.userId, myUserId)),
    });
    isMember = !!membership;
  }

  const owner = await db.query.usersTable.findFirst({ where: eq(usersTable.id, group.ownerId) });

  return {
    id: group.id,
    name: group.name,
    description: group.description,
    branch: group.branch,
    semester: group.semester,
    isPrivate: group.isPrivate,
    inviteCode: group.isPrivate && myUserId ? group.inviteCode : undefined,
    ownerId: group.ownerId,
    ownerUsername: owner?.username,
    ownerDisplayName: owner?.displayName,
    ownerAvatarUrl: owner?.avatarUrl,
    memberCount: Number(memberCount[0]?.count ?? 0),
    isMember,
    createdAt: group.createdAt.toISOString(),
  };
}

router.get("/", async (req: any, res: any) => {
  try {
    const { branch } = req.query;
    let groups;

    if (branch) {
      groups = await db
        .select()
        .from(studyGroupsTable)
        .where(and(eq(studyGroupsTable.isPrivate, false), eq(studyGroupsTable.branch, branch)));
    } else {
      groups = await db.select().from(studyGroupsTable).where(eq(studyGroupsTable.isPrivate, false));
    }

    let myUser: any = null;
    if (req.clerkUserId) {
      myUser = await db.query.usersTable.findFirst({
        where: eq(usersTable.clerkId, req.clerkUserId),
      });
    }

    const results = await Promise.all(groups.map((g) => enrichGroup(g, myUser?.id)));
    res.json(results);
  } catch (err) {
    req.log.error({ err }, "listGroups error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", requireAuth, async (req: any, res: any) => {
  try {
    const me = await getOrCreateUser(req.clerkUserId);
    const { name, description, branch, semester, isPrivate } = req.body;

    if (!name || name.trim().length < 3) {
      return res.status(400).json({ error: "Group name must be at least 3 characters" });
    }

    const inviteCode = isPrivate ? generateInviteCode() : null;

    const [group] = await db
      .insert(studyGroupsTable)
      .values({
        name: name.trim(),
        description,
        branch,
        semester,
        isPrivate: !!isPrivate,
        inviteCode,
        ownerId: me.id,
      })
      .returning();

    await db.insert(groupMembersTable).values({ groupId: group.id, userId: me.id, role: "owner" });

    res.status(201).json(await enrichGroup(group, me.id));
  } catch (err) {
    req.log.error({ err }, "createGroup error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/join", requireAuth, async (req: any, res: any) => {
  try {
    const groupId = parseInt(req.params.id);
    const me = await getOrCreateUser(req.clerkUserId);
    const { inviteCode } = req.body;

    const group = await db.query.studyGroupsTable.findFirst({
      where: eq(studyGroupsTable.id, groupId),
    });
    if (!group) return res.status(404).json({ error: "Group not found" });

    if (group.isPrivate) {
      if (!inviteCode || inviteCode !== group.inviteCode) {
        return res.status(403).json({ error: "Invalid invite code" });
      }
    }

    const existing = await db.query.groupMembersTable.findFirst({
      where: and(eq(groupMembersTable.groupId, groupId), eq(groupMembersTable.userId, me.id)),
    });
    if (existing) {
      return res.json(await enrichGroup(group, me.id));
    }

    await db.insert(groupMembersTable).values({ groupId, userId: me.id, role: "member" });

    if (group.ownerId !== me.id) {
      const newCountRow = await db
        .select({ count: sql<number>`count(*)` })
        .from(groupMembersTable)
        .where(eq(groupMembersTable.groupId, groupId));
      const newCount = Number(newCountRow[0]?.count ?? 0);
      const { notificationsTable } = await import("@workspace/db");
      await db.insert(notificationsTable).values({
        userId: group.ownerId,
        type: "group_join",
        title: `${me.displayName} joined your group`,
        message: `"${group.name}" now has ${newCount} member${newCount !== 1 ? "s" : ""}`,
        link: `/groups/${group.id}`,
      });
    }

    res.json(await enrichGroup(group, me.id));
  } catch (err) {
    req.log.error({ err }, "joinGroup error");
    res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", async (req: any, res: any) => {
  try {
    const groupId = parseInt(req.params.id);
    const group = await db.query.studyGroupsTable.findFirst({
      where: eq(studyGroupsTable.id, groupId),
    });
    if (!group) return res.status(404).json({ error: "Group not found" });

    let myUser: any = null;
    if (req.clerkUserId) {
      myUser = await db.query.usersTable.findFirst({
        where: eq(usersTable.clerkId, req.clerkUserId),
      });
    }

    const members = await db
      .select()
      .from(groupMembersTable)
      .where(eq(groupMembersTable.groupId, groupId));

    const membersWithUsers = await Promise.all(
      members.map(async (m) => {
        const u = await db.query.usersTable.findFirst({ where: eq(usersTable.id, m.userId) });
        return {
          id: m.id,
          userId: m.userId,
          username: u?.username,
          displayName: u?.displayName,
          avatarUrl: u?.avatarUrl,
          role: m.role,
          joinedAt: m.joinedAt.toISOString(),
        };
      })
    );

    const enriched = await enrichGroup(group, myUser?.id);

    res.json({ ...enriched, members: membersWithUsers });
  } catch (err) {
    req.log.error({ err }, "getGroup error");
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
