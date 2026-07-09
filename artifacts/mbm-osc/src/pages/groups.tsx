import { useState } from "react";
import { Link } from "wouter";
import { AppLayout } from "@/components/layout/app-layout";
import { useListGroups, useGetMe } from "@workspace/api-client-react";
import { CreateGroupDialog } from "@/components/create-group-dialog";
import { JoinGroupDialog } from "@/components/join-group-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Plus, LogIn, Lock, Globe } from "lucide-react";

interface Group {
  id: number;
  name: string;
  description?: string | null;
  branch?: string | null;
  semester?: number | null;
  isPrivate: boolean;
  ownerId: number;
  ownerUsername?: string | null;
  ownerDisplayName?: string | null;
  ownerAvatarUrl?: string | null;
  memberCount: number;
  isMember: boolean;
  createdAt: string;
}

function GroupCard({ group }: { group: Group }) {
  return (
    <Link href={`/groups/${group.id}`}>
      <Card className="group h-full border-border bg-card hover:border-primary/50 transition-colors cursor-pointer">
        <CardHeader className="p-4 pb-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0 space-y-1">
              <CardTitle className="text-base font-semibold truncate group-hover:text-primary transition-colors">
                {group.name}
              </CardTitle>
              <div className="flex items-center gap-2 flex-wrap">
                {group.branch && <Badge variant="secondary" className="text-xs">{group.branch}</Badge>}
                {group.semester && <Badge variant="outline" className="text-xs">Sem {group.semester}</Badge>}
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  {group.isPrivate ? <Lock className="h-3 w-3" /> : <Globe className="h-3 w-3" />}
                  {group.isPrivate ? "Private" : "Public"}
                </span>
              </div>
            </div>
            {group.isMember && (
              <Badge className="shrink-0 text-xs bg-primary/20 text-primary border-primary/30">Joined</Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-4 pt-1 space-y-3">
          {group.description && (
            <p className="text-sm text-muted-foreground line-clamp-2">{group.description}</p>
          )}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <Avatar className="h-4 w-4">
                <AvatarImage src={group.ownerAvatarUrl ?? undefined} />
                <AvatarFallback className="text-[8px]">{group.ownerDisplayName?.charAt(0)}</AvatarFallback>
              </Avatar>
              <span className="truncate max-w-[100px]">{group.ownerDisplayName}</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              {group.memberCount} member{group.memberCount !== 1 ? "s" : ""}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

export default function Groups() {
  const { data: me } = useGetMe();
  const { data: groups, isLoading } = useListGroups(me?.branch ? { branch: me.branch } : {});
  const [createOpen, setCreateOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);

  const myGroups = groups?.filter((g: Group) => g.isMember) ?? [];
  const discoverGroups = groups?.filter((g: Group) => !g.isMember) ?? [];

  return (
    <AppLayout>
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Study Groups</h1>
            <p className="text-muted-foreground mt-1">Collaborate with peers from your branch and semester.</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="gap-2" onClick={() => setJoinOpen(true)}>
              <LogIn className="h-4 w-4" />
              Join via Code
            </Button>
            <Button className="gap-2" onClick={() => setCreateOpen(true)}>
              <Plus className="h-4 w-4" />
              Create Group
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-36 w-full" />)}
          </div>
        ) : (
          <>
            {myGroups.length > 0 && (
              <section className="space-y-4">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <Users className="h-5 w-5 text-primary" />
                  My Groups
                  <span className="text-sm font-normal text-muted-foreground">({myGroups.length})</span>
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {myGroups.map((g: Group) => <GroupCard key={g.id} group={g} />)}
                </div>
              </section>
            )}

            <section className="space-y-4">
              <h2 className="text-lg font-semibold flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                Discover Groups
                {me?.branch && (
                  <span className="text-sm font-normal text-muted-foreground">— {me.branch}</span>
                )}
                <span className="text-sm font-normal text-muted-foreground">({discoverGroups.length})</span>
              </h2>
              {discoverGroups.length > 0 ? (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {discoverGroups.map((g: Group) => <GroupCard key={g.id} group={g} />)}
                </div>
              ) : (
                <div className="text-center py-16 border border-border rounded-lg bg-card">
                  <Users className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                  <p className="font-medium text-muted-foreground">No public groups yet</p>
                  <p className="text-sm text-muted-foreground mt-1">Be the first to create one for your branch!</p>
                </div>
              )}
            </section>
          </>
        )}
      </div>

      <CreateGroupDialog open={createOpen} onOpenChange={setCreateOpen} defaultBranch={me?.branch ?? undefined} />
      <JoinGroupDialog open={joinOpen} onOpenChange={setJoinOpen} />
    </AppLayout>
  );
}
