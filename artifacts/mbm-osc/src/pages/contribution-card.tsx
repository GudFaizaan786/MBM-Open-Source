import { useRef, useState } from "react";
import { AppLayout } from "@/components/layout/app-layout";
import { ShareableCard, useCardActions } from "@/components/shareable-card";
import { useGetMe } from "@workspace/api-client-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Download, Link2, Sun, Moon, Trophy, Flame, Share2 } from "lucide-react";

async function fetchCardData() {
  const res = await fetch("/api/users/me/card");
  if (!res.ok) throw new Error("Failed to load card data");
  return res.json();
}

export default function ContributionCard() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const cardRef = useRef<HTMLDivElement>(null);

  const { data: me } = useGetMe();
  const { data: cardData, isLoading } = useQuery({
    queryKey: ["card-data"],
    queryFn: fetchCardData,
  });

  const { downloadCard, copyCardLink } = useCardActions(cardRef, cardData?.username ?? "");

  if (isLoading || !cardData) {
    return (
      <AppLayout>
        <div className="max-w-2xl mx-auto space-y-6">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-72 w-full" />
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Share2 className="h-7 w-7 text-primary" />
            My Contribution Card
          </h1>
          <p className="text-muted-foreground mt-1">Show off your campus achievements on LinkedIn, WhatsApp, or your college group!</p>
        </div>

        {/* Theme toggle */}
        <div className="flex items-center gap-2">
          <Button
            variant={theme === "dark" ? "default" : "outline"}
            size="sm"
            className="gap-1.5"
            onClick={() => setTheme("dark")}
          >
            <Moon className="h-3.5 w-3.5" />
            Dark
          </Button>
          <Button
            variant={theme === "light" ? "default" : "outline"}
            size="sm"
            className="gap-1.5"
            onClick={() => setTheme("light")}
          >
            <Sun className="h-3.5 w-3.5" />
            Light
          </Button>
        </div>

        {/* Card preview */}
        <div className="flex justify-center overflow-x-auto pb-4">
          <div ref={cardRef}>
            <ShareableCard data={cardData} theme={theme} />
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button className="gap-2 flex-1" onClick={downloadCard}>
            <Download className="h-4 w-4" />
            Download PNG
          </Button>
          <Button variant="outline" className="gap-2 flex-1" onClick={copyCardLink}>
            <Link2 className="h-4 w-4" />
            Copy shareable link
          </Button>
        </div>

        <p className="text-xs text-center text-muted-foreground">
          💡 Tip: Share on LinkedIn, WhatsApp, or your college group!
        </p>

        {/* Stats breakdown */}
        <Card className="border-border bg-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-semibold">Your Stats</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="space-y-1">
              <div className="text-2xl font-bold">{cardData.totalContributions.toLocaleString()}</div>
              <div className="text-xs text-muted-foreground">Total Contributions</div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold flex items-center gap-1">
                {cardData.currentStreak}
                <Flame className="h-5 w-5 text-orange-500" />
              </div>
              <div className="text-xs text-muted-foreground">Current Streak</div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold flex items-center gap-1">
                #{cardData.rank}
                <Trophy className="h-5 w-5 text-yellow-500" />
              </div>
              <div className="text-xs text-muted-foreground">Campus Rank</div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold">{cardData.longestStreak}d</div>
              <div className="text-xs text-muted-foreground">Longest Streak</div>
            </div>
            {cardData.topSubjects.length > 0 && (
              <div className="space-y-1 col-span-2">
                <div className="text-sm font-medium">{cardData.topSubjects.join(", ")}</div>
                <div className="text-xs text-muted-foreground">Top Subjects</div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
