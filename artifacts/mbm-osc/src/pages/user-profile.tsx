import { AppLayout } from "@/components/layout/app-layout";
import { 
  useGetUserByUsername, 
  useGetUserRepos,
  useGetUserContributions
} from "@workspace/api-client-react";
import { useParams } from "wouter";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ContributionGraph } from "@/components/contribution-graph";
import { RepoCard } from "@/components/repo-card";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Building2, Calendar, GitCommit } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function UserProfile() {
  const { username } = useParams<{ username: string }>();
  const safeUsername = username || "";

  const { data: user, isLoading: loadingUser } = useGetUserByUsername(safeUsername, { query: { enabled: !!safeUsername } });
  const { data: repos, isLoading: loadingRepos } = useGetUserRepos(safeUsername, { query: { enabled: !!safeUsername } });
  const { data: contributions, isLoading: loadingContributions } = useGetUserContributions(safeUsername, { query: { enabled: !!safeUsername } });

  if (loadingUser) {
    return (
      <AppLayout>
        <div className="space-y-6 max-w-5xl mx-auto">
          <Skeleton className="h-48 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </AppLayout>
    );
  }

  if (!user) {
    return (
      <AppLayout>
        <div className="text-center py-20">User not found</div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="space-y-8 max-w-5xl mx-auto">
        <div className="flex flex-col md:flex-row gap-8 items-start">
          <div className="w-full md:w-1/3 flex flex-col gap-4">
            <Avatar className="h-48 w-48 border-4 border-card shadow-lg mx-auto md:mx-0">
              <AvatarImage src={user.avatarUrl || undefined} />
              <AvatarFallback className="text-4xl">{user.displayName.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="text-center md:text-left">
              <h1 className="text-2xl font-bold tracking-tight">{user.displayName}</h1>
              <p className="text-xl text-muted-foreground font-light">@{user.username}</p>
            </div>
            {user.bio && (
              <p className="text-foreground leading-relaxed text-center md:text-left">{user.bio}</p>
            )}
            <div className="flex flex-col gap-2 text-sm text-muted-foreground pt-4 border-t border-border">
              {user.branch && (
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4" />
                  {user.branch}
                </div>
              )}
              {user.year && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {user.year}
                </div>
              )}
            </div>
          </div>
          <div className="w-full md:w-2/3 space-y-6">
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <GitCommit className="h-5 w-5 text-primary" />
                Contribution Graph
              </h2>
              {loadingContributions && !contributions ? (
                <Skeleton className="h-48 w-full rounded-lg" />
              ) : (
                <ContributionGraph data={contributions} />
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4 pt-8 border-t border-border">
          <h2 className="text-2xl font-bold">Repositories</h2>
          {loadingRepos ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-40 w-full" />)}
            </div>
          ) : repos && repos.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {repos.map(repo => (
                <RepoCard key={repo.id} repo={repo} />
              ))}
            </div>
          ) : (
            <Card className="bg-card border-border border-dashed">
              <CardContent className="py-12 text-center text-muted-foreground">
                @{user.username} hasn't created any repositories yet.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
