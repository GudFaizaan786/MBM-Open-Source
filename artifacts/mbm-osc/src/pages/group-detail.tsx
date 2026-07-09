import { AppLayout } from "@/components/layout/app-layout";
import { useParams, Link } from "wouter";
import { useGetMe } from "@workspace/api-client-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { JoinGroupDialog } from "@/components/join-group-dialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Lock, Globe, Copy, Check, LogIn, Crown } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

async function fetchGroup(id: number) {
  const res = await fetch(`/api/groups/${id}`);
  if (!res.ok) throw new Error("Group not found");
  return res.json();
}

export default function GroupDetail() {
  const { id } = useParams<{ id: string }>();
  const groupId = parseInt(id || "0");
  const { data: me } = useGetMe();
  const { toast } = useToast();
  const [copiedCode, setCopiedCode] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: group, isLoading, error } = useQuery({
    queryKey: ["group", groupId],
    queryFn: () => fetchGroup(groupId),
    enabled: !!groupId,
  });

  const copyInviteCode = () => {
    if (group?.inviteCode) {
      navigator.clipboard.writeText(group.inviteCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const myUserId = me?.id;
  const isOwner = myUserId && group?.ownerId === myUserId;
  const isMember = group?.isMember;

  if (isLoading) {
    return (
      <AppLayout>
        <div className="max-w-4xl mx-auto space-y-6">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </AppLayout>
    );
  }

  if (error || !group) {
    return (
      <AppLayout>
        <div className="text-center py-20 space-y-2">
          <p className="text-xl font-semibold">Group not found</p>
          <p className="text-muted-foreground">It may have been deleted or made private.</p>
          <Link href="/groups"><Button variant="outline" className="mt-4">Back to Groups</Button></Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/groups" className="hover:text-primary transition-colors">Study Groups</Link>
          <span>/</span>
          <span className="text-foreground font-medium truncate">{group.name}</span>
        </nav>

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-border pb-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight">{group.name}</h1>
              {group.branch && <Badge variant="secondary">{group.branch}</Badge>}
              {group.semester && <Badge variant="outline">Sem {group.semester}</Badge>}
              <span className="flex items-center gap-1 text-sm text-muted-foreground">
                {group.isPrivate ? <Lock className="h-3.5 w-3.5" /> : <Globe className="h-3.5 w-3.5" />}
                {group.isPrivate ? "Private" : "Public"}
              </span>
            </div>
            {group.description && <p className="text-muted-foreground">{group.description}</p>}
            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              {group.memberCount} member{group.memberCount !== 1 ? "s" : ""}
            </div>
          </div>

          <div className="flex gap-2 shrink-0">
            {!isMember && (
              <Button className="gap-2" onClick={() => setJoinOpen(true)}>
                <LogIn className="h-4 w-4" />
                Join Group
              </Button>
            )}
            {isOwner && group.inviteCode && (
              <Button variant="outline" className="gap-2 font-mono" onClick={copyInviteCode}>
                {copiedCode ? <><Check className="h-4 w-4" /> Copied</> : <><Copy className="h-4 w-4" /> {group.inviteCode}</>}
              </Button>
            )}
          </div>
        </div>

        {/* Members */}
        <Card className="border-border bg-card">
          <CardHeader className="py-3 px-4 border-b border-border">
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Users className="h-4 w-4" />
              Members
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {group.members?.length > 0 ? (
              <div className="divide-y divide-border">
                {group.members.map((m: any) => (
                  <div key={m.id} className="flex items-center justify-between px-4 py-3">
                    <Link href={`/u/${m.username}`}>
                      <div className="flex items-center gap-3 hover:opacity-80 transition-opacity cursor-pointer">
                        <Avatar className="h-8 w-8 border border-border">
                          <AvatarImage src={m.avatarUrl ?? undefined} />
                          <AvatarFallback>{m.displayName?.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="text-sm font-medium">{m.displayName}</p>
                          <p className="text-xs text-muted-foreground">@{m.username}</p>
                        </div>
                      </div>
                    </Link>
                    {m.role === "owner" && (
                      <span className="flex items-center gap-1 text-xs text-yellow-500">
                        <Crown className="h-3 w-3" />
                        Owner
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-10 text-muted-foreground text-sm">No members yet.</div>
            )}
          </CardContent>
        </Card>
      </div>

      <JoinGroupDialog
        open={joinOpen}
        onOpenChange={(v) => {
          setJoinOpen(v);
          if (!v) queryClient.invalidateQueries({ queryKey: ["group", groupId] });
        }}
        groupId={groupId}
        isPrivate={group.isPrivate}
      />
    </AppLayout>
  );
}
