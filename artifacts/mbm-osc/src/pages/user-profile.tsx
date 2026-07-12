import { AppLayout } from "@/components/layout/app-layout";
import {
  useGetUserByUsername,
  useGetUserRepos,
  useGetUserContributions,
  useGetMe,
} from "@workspace/api-client-react";
import { useParams, Link, Redirect, useSearch, useLocation } from "wouter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ContributionGraph } from "@/components/contribution-graph";
import { RepoCard } from "@/components/repo-card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Building2, Calendar, GitCommit, Pencil, Flame, Award,
  Share2, CheckCircle2, Star, Folder, ThumbsUp,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { ShareableCard } from "@/components/shareable-card";
import { useState } from "react";
import { RepoType } from "@workspace/api-client-react";

async function fetchCardData(_username: string) {
  const res = await fetch("/api/users/me/card");
  if (!res.ok) return null;
  return res.json();
}

async function fetchUserStats(username: string) {
  const res = await fetch(`/api/users/${username}/stats`);
  if (!res.ok) return { helpfulCount: 0 };
  return res.json();
}

type TabKey = "all" | RepoType;

const REPO_TABS: { key: TabKey; label: string }[] = [
  { key: "all", label: "All" },
  { key: RepoType.assignment, label: "Assignments" },
  { key: RepoType.note, label: "Notes" },
  { key: RepoType.project, label: "Projects" },
  { key: RepoType.skill, label: "Skills" },
];

export default function UserProfile() {
  const { username } = useParams<{ username: string }>();
  const safeUsername = username || "";
  const search = useSearch();
  const showCard = new URLSearchParams(search).get("card") === "true";
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState<TabKey>("all");

  const { data: me, isLoading: loadingMe } = useGetMe();

  const isBadUsername = !safeUsername || safeUsername === "null" || safeUsername === "undefined";

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: user, isLoading: loadingUser } = useGetUserByUsername(safeUsername, { query: { enabled: !!safeUsername && !isBadUsername } as any });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: repos, isLoading: loadingRepos } = useGetUserRepos(safeUsername, { query: { enabled: !!safeUsername && !isBadUsername } as any });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: contributions, isLoading: loadingContributions } = useGetUserContributions(safeUsername, { query: { enabled: !!safeUsername && !isBadUsername } as any });

  const isOwnProfile = !!me?.username && me.username === safeUsername;

  const { data: cardData } = useQuery({
    queryKey: ["card-data-profile", safeUsername],
    queryFn: () => fetchCardData(safeUsername),
    enabled: isOwnProfile && showCard,
  });

  const { data: userStats } = useQuery({
    queryKey: ["user-stats", safeUsername],
    queryFn: () => fetchUserStats(safeUsername),
    enabled: !!safeUsername && !isBadUsername,
  });

  // Derived stats
  const starsReceived = repos?.reduce((sum, r) => sum + (r.starCount ?? 0), 0) ?? 0;
  const helpfulCount = userStats?.helpfulCount ?? 0;

  // Top 3 subjects from user's repos
  const subjectCounts: Record<string, number> = {};
  repos?.forEach((r) => {
    if (r.subject) subjectCounts[r.subject] = (subjectCounts[r.subject] || 0) + 1;
  });
  const topSubjects = Object.entries(subjectCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([s]) => s);

  // Filtered repos by tab
  const filteredRepos = activeTab === "all"
    ? (repos ?? [])
    : (repos ?? []).filter((r) => r.type === activeTab);

  const tabCount = (key: TabKey) =>
    key === "all" ? (repos?.length ?? 0) : (repos?.filter((r) => r.type === key).length ?? 0);

  if (isBadUsername) {
    if (loadingMe) {
      return (
        <AppLayout>
          <div className="flex items-center justify-center py-32">
            <Skeleton className="h-8 w-48" />
          </div>
        </AppLayout>
      );
    }
    if (me?.username) {
      return <Redirect to={`/u/${me.username}`} />;
    }
    return (
      <AppLayout>
        <div className="text-center py-20 space-y-4">
          <p className="text-xl font-semibold">Profile not available</p>
          <p className="text-muted-foreground">Please sign in and set up your profile first.</p>
          <Link href="/settings"><Button variant="outline">Go to Settings</Button></Link>
        </div>
      </AppLayout>
    );
  }

  if (loadingUser) {
    return (
      <AppLayout>
        <div className="space-y-6 max-w-5xl mx-auto">
          <div className="flex gap-8">
            <Skeleton className="h-48 w-48 rounded-full flex-shrink-0" />
            <div className="flex-1 space-y-4 pt-4">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-16 w-full" />
            </div>
          </div>
          <Skeleton className="h-48 w-full rounded-xl" />
        </div>
      </AppLayout>
    );
  }

  if (!user) {
    return (
      <AppLayout>
        <div className="text-center py-20 space-y-4">
          <p className="text-xl font-semibold text-foreground">User not found</p>
          <p className="text-muted-foreground">
            No account with username <span className="font-mono text-primary">@{safeUsername}</span> exists.
          </p>
          {isOwnProfile && (
            <div className="pt-2">
              <Link href="/settings">
                <Button variant="outline">Set up your profile</Button>
              </Link>
            </div>
          )}
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-8 max-w-5xl mx-auto">

        {/* Shareable card prominently at top if ?card=true */}
        {showCard && cardData && (
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="overflow-x-auto w-full flex justify-center">
              <ShareableCard data={cardData} theme="dark" />
            </div>
            <Button variant="outline" size="sm" className="gap-2" onClick={() => navigate(`/u/${safeUsername}`)}>
              Back to profile
            </Button>
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-8 items-start">
          {/* Left column — avatar + info */}
          <div className="w-full md:w-1/3 flex flex-col gap-4">
            <div className="relative mx-auto md:mx-0 w-fit">
              <Avatar className="h-48 w-48 border-4 border-card shadow-lg">
                <AvatarImage src={user.avatarUrl || undefined} />
                <AvatarFallback className="text-4xl bg-primary/10 text-primary">
                  {user.displayName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>

            <div className="text-center md:text-left space-y-1">
              <h1 className="text-2xl font-bold tracking-tight">{user.displayName}</h1>
              <p className="text-lg text-muted-foreground font-light">@{user.username}</p>
            </div>

            {isOwnProfile && (
              <div className="flex gap-2">
                <Link href="/settings" className="flex-1">
                  <Button variant="outline" size="sm" className="w-full gap-2">
                    <Pencil className="h-3.5 w-3.5" />
                    Edit Profile
                  </Button>
                </Link>
                <Link href="/card">
                  <Button variant="outline" size="sm" className="gap-2">
                    <Share2 className="h-3.5 w-3.5" />
                    Share Card
                  </Button>
                </Link>
              </div>
            )}

            {user.bio && (
              <p className="text-foreground leading-relaxed text-center md:text-left text-sm">{user.bio}</p>
            )}

            {/* Contribution & streak badges */}
            <div className="flex flex-wrap gap-2 justify-center md:justify-start pt-1">
              <Badge variant="secondary" className="gap-1.5 text-xs">
                <GitCommit className="h-3 w-3 text-primary" />
                {user.totalContributions} contributions
              </Badge>
              {(user.currentStreak ?? 0) > 0 && (
                <Badge variant="secondary" className="gap-1.5 text-xs">
                  <Flame className="h-3 w-3 text-orange-400" />
                  {user.currentStreak} day streak
                </Badge>
              )}
              {(user.longestStreak ?? 0) > 0 && (
                <Badge variant="secondary" className="gap-1.5 text-xs">
                  <Award className="h-3 w-3 text-yellow-400" />
                  Best: {user.longestStreak} days
                </Badge>
              )}
            </div>

            {/* 12A — Batch, section, verified, subject expertise badges */}
            <div className="flex flex-wrap gap-2 justify-center md:justify-start">
              {user.batchYear && (
                <Badge variant="outline" className="gap-1.5 text-xs">
                  <Calendar className="h-3 w-3" />
                  Batch of {user.batchYear}
                </Badge>
              )}
              {user.section && (
                <Badge variant="outline" className="gap-1.5 text-xs">
                  Section {user.section}
                </Badge>
              )}
              {user.emailVerified && (
                <Badge variant="outline" className="gap-1.5 text-xs border-green-500/40 text-green-600 dark:text-green-400">
                  <CheckCircle2 className="h-3 w-3" />
                  MBM Verified
                </Badge>
              )}
            </div>

            {/* Subject expertise */}
            {topSubjects.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider text-center md:text-left">Top Subjects</p>
                <div className="flex flex-wrap gap-1.5 justify-center md:justify-start">
                  {topSubjects.map((s) => (
                    <span key={s} className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-mono font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Helpful count */}
            {helpfulCount > 0 && (
              <p className="text-sm text-muted-foreground text-center md:text-left flex items-center gap-1.5 justify-center md:justify-start">
                <ThumbsUp className="h-3.5 w-3.5 text-primary" />
                helped <span className="font-semibold text-foreground">{helpfulCount}</span> students
              </p>
            )}

            <div className="flex flex-col gap-2 text-sm text-muted-foreground pt-2 border-t border-border">
              {user.branch && (
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 flex-shrink-0" />
                  <span>{user.branch}</span>
                </div>
              )}
              {user.year && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 flex-shrink-0" />
                  <span>{user.year}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right column — contribution graph + stats cards */}
          <div className="w-full md:w-2/3 space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <GitCommit className="h-5 w-5 text-primary" />
                Contribution Graph
              </h2>
              {loadingContributions ? (
                <Skeleton className="h-48 w-full rounded-lg" />
              ) : (
                <ContributionGraph data={contributions} />
              )}
            </div>

            {/* 12C — Stats cards 2x2 on mobile, 4x1 on desktop */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Card className="bg-card border-border">
                <CardContent className="p-4 flex flex-col items-center text-center gap-1">
                  <Folder className="h-5 w-5 text-primary mb-1" />
                  <p className="text-2xl font-bold">{repos?.length ?? 0}</p>
                  <p className="text-xs text-muted-foreground">Repos Created</p>
                </CardContent>
              </Card>
              <Card className="bg-card border-border">
                <CardContent className="p-4 flex flex-col items-center text-center gap-1">
                  <Star className="h-5 w-5 text-yellow-400 mb-1" />
                  <p className="text-2xl font-bold">{starsReceived}</p>
                  <p className="text-xs text-muted-foreground">Stars Received</p>
                </CardContent>
              </Card>
              <Card className="bg-card border-border">
                <CardContent className="p-4 flex flex-col items-center text-center gap-1">
                  <ThumbsUp className="h-5 w-5 text-green-400 mb-1" />
                  <p className="text-2xl font-bold">{helpfulCount}</p>
                  <p className="text-xs text-muted-foreground">Students Helped</p>
                </CardContent>
              </Card>
              <Card className="bg-card border-border">
                <CardContent className="p-4 flex flex-col items-center text-center gap-1">
                  <Flame className="h-5 w-5 text-orange-400 mb-1" />
                  <p className="text-2xl font-bold">{user.longestStreak ?? 0}</p>
                  <p className="text-xs text-muted-foreground">Longest Streak</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>

        {/* 12B + Repositories section */}
        <div className="space-y-4 pt-8 border-t border-border">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">
              Repositories
              {repos && repos.length > 0 && (
                <span className="ml-2 text-lg text-muted-foreground font-normal">({repos.length})</span>
              )}
            </h2>
            {isOwnProfile && (
              <Link href="/new-repo">
                <Button size="sm" variant="outline" className="gap-2">
                  New Repository
                </Button>
              </Link>
            )}
          </div>

          {/* 12B — Tab filters */}
          {repos && repos.length > 0 && (
            <div className="flex flex-wrap gap-2 border-b border-border pb-2">
              {REPO_TABS.map((tab) => {
                const count = tabCount(tab.key);
                const isActive = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-3 py-1.5 text-sm rounded-md transition-colors font-medium flex items-center gap-1.5 ${
                      isActive
                        ? "bg-primary/10 text-primary border border-primary/30"
                        : "text-muted-foreground hover:text-foreground hover:bg-muted border border-transparent"
                    }`}
                  >
                    {tab.label}
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${isActive ? "bg-primary/20" : "bg-muted"}`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {loadingRepos ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-40 w-full" />)}
            </div>
          ) : filteredRepos.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRepos.map(repo => (
                <RepoCard key={repo.id} repo={repo} />
              ))}
            </div>
          ) : (
            <Card className="bg-card border-border border-dashed">
              <CardContent className="py-12 text-center text-muted-foreground space-y-3">
                {activeTab === "all" ? (
                  <>
                    <p>@{user.username} hasn't created any repositories yet.</p>
                    {isOwnProfile && (
                      <Link href="/new-repo">
                        <Button variant="outline" size="sm">Create your first repository</Button>
                      </Link>
                    )}
                  </>
                ) : (
                  <p>No {activeTab} repositories yet.</p>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
