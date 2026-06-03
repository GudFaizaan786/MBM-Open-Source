import { AppLayout } from "@/components/layout/app-layout";
import { 
  useGetDashboardSummary, 
  useGetRecentActivity, 
  useGetTrendingRepos,
  useGetMe,
  useGetUserContributions
} from "@workspace/api-client-react";
import { ContributionGraph } from "@/components/contribution-graph";
import { RepoCard } from "@/components/repo-card";
import { ActivityItem } from "@/components/activity-item";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, BookOpen, GitCommit, Zap } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { data: me } = useGetMe();
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: activity, isLoading: loadingActivity } = useGetRecentActivity();
  const { data: trending, isLoading: loadingTrending } = useGetTrendingRepos();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: contributions, isLoading: loadingContributions } = useGetUserContributions(me?.username || "", { query: { enabled: !!me?.username } as any });

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Welcome back{me ? `, ${me.displayName}` : ''}</h1>
          <p className="text-muted-foreground mt-1">Here's what's happening around MBM campus today.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loadingSummary ? <Skeleton className="h-8 w-16" /> : (
                <div className="text-2xl font-bold">{summary?.totalUsers || 0}</div>
              )}
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Repositories</CardTitle>
              <BookOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loadingSummary ? <Skeleton className="h-8 w-16" /> : (
                <div className="text-2xl font-bold">{summary?.totalRepos || 0}</div>
              )}
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Contributions</CardTitle>
              <GitCommit className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loadingSummary ? <Skeleton className="h-8 w-16" /> : (
                <div className="text-2xl font-bold">{summary?.totalContributions || 0}</div>
              )}
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Skills</CardTitle>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {loadingSummary ? <Skeleton className="h-8 w-16" /> : (
                <div className="text-2xl font-bold">{summary?.byType?.skill || 0}</div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Contribution Graph */}
        <div>
          {loadingContributions && !contributions ? (
            <Skeleton className="h-48 w-full rounded-lg" />
          ) : (
            <ContributionGraph data={contributions} />
          )}
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Trending Repos */}
          <div className="md:col-span-2 space-y-4">
            <h2 className="text-xl font-bold">Trending Repositories</h2>
            {loadingTrending ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 w-full" />)}
              </div>
            ) : trending && trending.length > 0 ? (
              <div className="grid sm:grid-cols-2 gap-4">
                {trending.map(repo => (
                  <RepoCard key={repo.id} repo={repo} />
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-card border border-border rounded-lg text-muted-foreground">
                No trending repositories found.
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Campus Activity</h2>
            <Card className="bg-card border-border h-[400px] overflow-hidden flex flex-col">
              <CardContent className="p-0 flex-1 overflow-y-auto px-4 py-2">
                {loadingActivity ? (
                  <div className="space-y-4 py-4">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="flex gap-4">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <div className="space-y-2 flex-1">
                          <Skeleton className="h-4 w-full" />
                          <Skeleton className="h-3 w-2/3" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : activity && activity.length > 0 ? (
                  activity.map(item => (
                    <ActivityItem key={item.id} item={item} />
                  ))
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    No recent activity.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
