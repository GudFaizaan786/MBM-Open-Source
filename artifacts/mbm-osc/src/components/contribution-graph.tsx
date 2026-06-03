import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ContributionGraph as GraphData } from "@workspace/api-client-react";
import { Flame, Star } from "lucide-react";

export function ContributionGraph({ data }: { data?: GraphData }) {
  if (!data) return <div className="h-48 bg-muted animate-pulse rounded-lg" />;

  const getLevelColor = (level: number) => {
    switch (level) {
      case 0: return "bg-muted";
      case 1: return "bg-primary/30";
      case 2: return "bg-primary/50";
      case 3: return "bg-primary/80";
      case 4: return "bg-primary";
      default: return "bg-muted";
    }
  };

  return (
    <Card className="border-border bg-card">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-semibold">Contributions</CardTitle>
        <div className="flex gap-4 text-sm">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Star className="h-4 w-4 text-yellow-500" />
            <span className="font-medium text-foreground">{data.totalContributions}</span> Total
          </div>
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Flame className="h-4 w-4 text-orange-500" />
            <span className="font-medium text-foreground">{data.currentStreak}</span> Streak
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col gap-2">
          <div className="flex gap-1 overflow-x-auto pb-2 scrollbar-thin">
            {data.weeks.map((week, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-1">
                {week.days.map((day, dIdx) => (
                  <div
                    key={dIdx}
                    title={`${day.count} contributions on ${day.date}`}
                    className={`w-3 h-3 rounded-sm ${getLevelColor(day.level)} transition-colors hover:ring-2 hover:ring-ring hover:ring-offset-1 hover:ring-offset-background`}
                  />
                ))}
              </div>
            ))}
          </div>
          <div className="flex items-center justify-end gap-2 text-xs text-muted-foreground mt-2">
            <span>Less</span>
            <div className="flex gap-1">
              {[0, 1, 2, 3, 4].map(level => (
                <div key={level} className={`w-3 h-3 rounded-sm ${getLevelColor(level)}`} />
              ))}
            </div>
            <span>More</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
