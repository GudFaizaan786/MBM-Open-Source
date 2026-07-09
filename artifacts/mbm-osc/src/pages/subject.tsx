import { AppLayout } from "@/components/layout/app-layout";
import { useParams, Link } from "wouter";
import { useListRepos, useListSubjects } from "@workspace/api-client-react";
import { RepoCard } from "@/components/repo-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, ChevronRight } from "lucide-react";
import { useState } from "react";

type SortOption = "stars" | "recent";

export default function SubjectPage() {
  const { code } = useParams<{ code: string }>();
  const [sort, setSort] = useState<SortOption>("recent");

  const { data: subjects, isLoading: loadingSubject } = useListSubjects({});
  const subject = subjects?.find((s: any) => s.code === code);

  const { data: repos, isLoading: loadingRepos } = useListRepos({ subject: code });

  const sortedRepos = repos
    ? [...repos].sort((a, b) => {
        if (sort === "stars") return b.starCount - a.starCount;
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      })
    : [];

  const topContributors = repos
    ? Object.entries(
        repos.reduce<Record<string, { username: string; displayName: string; avatarUrl?: string | null; count: number }>>((acc, r) => {
          const key = r.ownerUsername;
          if (!acc[key]) acc[key] = { username: r.ownerUsername, displayName: r.ownerDisplayName, avatarUrl: r.ownerAvatarUrl, count: 0 };
          acc[key].count++;
          return acc;
        }, {})
      )
        .sort((a, b) => b[1].count - a[1].count)
        .slice(0, 5)
        .map(([, v]) => v)
    : [];

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground">
          <Link href="/explore" className="hover:text-primary transition-colors">Explore</Link>
          <ChevronRight className="h-3.5 w-3.5" />
          {subject?.branch && (
            <>
              <span className="hover:text-primary cursor-pointer">{subject.branch}</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </>
          )}
          <span className="text-foreground font-medium">{code}</span>
        </nav>

        {/* Header */}
        {loadingSubject ? (
          <Skeleton className="h-20 w-full" />
        ) : (
          <div className="space-y-2 border-b border-border pb-6">
            <div className="flex flex-wrap items-center gap-3">
              <BookOpen className="h-6 w-6 text-primary" />
              <h1 className="text-2xl font-bold tracking-tight">{subject?.name ?? code}</h1>
              <Badge variant="outline" className="font-mono">{code}</Badge>
            </div>
            <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
              {subject?.branch && <span>Branch: <strong className="text-foreground">{subject.branch}</strong></span>}
              {subject?.semester && <span>Semester: <strong className="text-foreground">{subject.semester}</strong></span>}
              {subject?.credits && <span>Credits: <strong className="text-foreground">{subject.credits}</strong></span>}
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Repos */}
          <div className="lg:col-span-3 space-y-4">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">
                {repos ? `${repos.length} repositor${repos.length !== 1 ? "ies" : "y"}` : "Loading..."}
              </p>
              <div className="flex gap-1">
                <Button variant={sort === "recent" ? "secondary" : "outline"} size="sm" onClick={() => setSort("recent")}>
                  Most Recent
                </Button>
                <Button variant={sort === "stars" ? "secondary" : "outline"} size="sm" onClick={() => setSort("stars")}>
                  Most Starred
                </Button>
              </div>
            </div>
            {loadingRepos ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-36 w-full" />)}
              </div>
            ) : sortedRepos.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {sortedRepos.map((r) => <RepoCard key={r.id} repo={r} />)}
              </div>
            ) : (
              <div className="text-center py-16 border border-border rounded-lg bg-card">
                <BookOpen className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                <p className="font-medium text-muted-foreground">No repositories for this subject yet.</p>
                <Link href="/new-repo">
                  <Button variant="outline" size="sm" className="mt-4">Create the first one</Button>
                </Link>
              </div>
            )}
          </div>

          {/* Sidebar: Top contributors */}
          {topContributors.length > 0 && (
            <div className="space-y-4">
              <div className="border border-border rounded-lg bg-card p-4 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Top Contributors</p>
                {topContributors.map((c, i) => (
                  <Link key={c.username} href={`/u/${c.username}`}>
                    <div className="flex items-center gap-2.5 hover:opacity-80 transition-opacity cursor-pointer">
                      <span className="text-xs text-muted-foreground w-4 tabular-nums">{i + 1}</span>
                      <img
                        src={c.avatarUrl ?? `https://api.dicebear.com/7.x/initials/svg?seed=${c.displayName}`}
                        className="h-6 w-6 rounded-full border border-border"
                        alt={c.displayName}
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{c.displayName}</p>
                        <p className="text-xs text-muted-foreground">{c.count} repo{c.count !== 1 ? "s" : ""}</p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
