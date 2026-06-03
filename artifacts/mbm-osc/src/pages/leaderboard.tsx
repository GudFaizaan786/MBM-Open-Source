import { AppLayout } from "@/components/layout/app-layout";
import { useGetLeaderboard, GetLeaderboardPeriod } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Trophy, Flame, GitCommit, BookOpen, Crown, Medal } from "lucide-react";
import { useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";

export default function Leaderboard() {
  const [period, setPeriod] = useState<GetLeaderboardPeriod>(GetLeaderboardPeriod.alltime);
  const { data: leaderboard, isLoading } = useGetLeaderboard({ period });

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown className="h-6 w-6 text-yellow-500 drop-shadow-sm" />;
      case 2: return <Medal className="h-6 w-6 text-gray-300 drop-shadow-sm" />;
      case 3: return <Medal className="h-6 w-6 text-amber-700 drop-shadow-sm" />;
      default: return <div className="h-6 w-6 flex items-center justify-center font-bold text-muted-foreground">#{rank}</div>;
    }
  };

  const getRankColor = (rank: number) => {
    switch (rank) {
      case 1: return "bg-yellow-500/10 border-yellow-500/30 text-yellow-600 dark:text-yellow-400";
      case 2: return "bg-gray-300/10 border-gray-300/30 text-gray-600 dark:text-gray-300";
      case 3: return "bg-amber-700/10 border-amber-700/30 text-amber-800 dark:text-amber-600";
      default: return "bg-card border-border";
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6 max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
              <Trophy className="h-8 w-8 text-primary" />
              Leaderboard
            </h1>
            <p className="text-muted-foreground mt-1">The most active contributors on campus.</p>
          </div>
          <Tabs value={period} onValueChange={(v) => setPeriod(v as GetLeaderboardPeriod)} className="w-full sm:w-[300px]">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value={GetLeaderboardPeriod.week}>Week</TabsTrigger>
              <TabsTrigger value={GetLeaderboardPeriod.month}>Month</TabsTrigger>
              <TabsTrigger value={GetLeaderboardPeriod.alltime}>All Time</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="space-y-3 pt-4">
          {isLoading ? (
            [...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-20 w-full" />
            ))
          ) : leaderboard && leaderboard.length > 0 ? (
            leaderboard.map((user) => (
              <Link key={user.userId} href={`/u/${user.username}`}>
                <Card className={`overflow-hidden transition-all hover:-translate-y-0.5 cursor-pointer ${getRankColor(user.rank)}`}>
                  <CardContent className="p-4 flex items-center gap-4 sm:gap-6">
                    <div className="w-8 flex justify-center shrink-0">
                      {getRankIcon(user.rank)}
                    </div>
                    <Avatar className="h-12 w-12 border-2 border-background shadow-sm">
                      <AvatarImage src={user.avatarUrl || undefined} />
                      <AvatarFallback>{user.displayName.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-lg truncate">{user.displayName}</h3>
                        {user.branch && (
                          <span className="hidden sm:inline-flex px-2 py-0.5 rounded text-[10px] font-semibold bg-primary/10 text-primary uppercase tracking-wider">
                            {user.branch}
                          </span>
                        )}
                      </div>
                      <p className="text-sm opacity-80 truncate">@{user.username}</p>
                    </div>
                    <div className="flex items-center gap-4 sm:gap-8 opacity-90">
                      <div className="hidden sm:flex flex-col items-center">
                        <BookOpen className="h-4 w-4 mb-1" />
                        <span className="text-xs font-medium">{user.repoCount}</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <Flame className="h-4 w-4 mb-1 text-orange-500" />
                        <span className="text-xs font-medium">{user.currentStreak}</span>
                      </div>
                      <div className="flex flex-col items-center min-w-[3rem]">
                        <GitCommit className="h-4 w-4 mb-1 text-primary" />
                        <span className="text-sm font-bold">{user.totalContributions}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))
          ) : (
            <div className="text-center py-20 bg-card border border-border rounded-lg text-muted-foreground">
              No contributors found for this period.
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
