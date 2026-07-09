import { useState } from "react";
import { useAddReaction, useRemoveReaction } from "@workspace/api-client-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface ReactionSummary {
  helpful: number;
  fire: number;
  bookmark: number;
  myReactions: string[];
}

interface ReactionBarProps {
  repoId: number;
  summary: ReactionSummary;
  className?: string;
}

const REACTIONS = [
  { type: "helpful", emoji: "👍", label: "Helpful", tooltip: (n: number) => `${n} student${n !== 1 ? "s" : ""} found this helpful` },
  { type: "fire", emoji: "🔥", label: "Fire", tooltip: (n: number) => `${n} student${n !== 1 ? "s" : ""} think this is fire` },
  { type: "bookmark", emoji: "🔖", label: "Bookmark", tooltip: (n: number) => `${n} student${n !== 1 ? "s" : ""} bookmarked this` },
] as const;

type ReactionType = "helpful" | "fire" | "bookmark";

export function ReactionBar({ repoId, summary: initialSummary, className }: ReactionBarProps) {
  const [optimistic, setOptimistic] = useState<ReactionSummary>(initialSummary);

  const addReaction = useAddReaction({
    mutation: {
      onSuccess: (data: any) => setOptimistic(data),
      onError: () => setOptimistic(initialSummary),
    },
  });

  const removeReaction = useRemoveReaction({
    mutation: {
      onSuccess: (data: any) => setOptimistic(data),
      onError: () => setOptimistic(initialSummary),
    },
  });

  const toggle = (type: ReactionType) => {
    const hasIt = optimistic.myReactions.includes(type);

    setOptimistic((prev) => ({
      ...prev,
      [type]: hasIt ? Math.max(0, prev[type] - 1) : prev[type] + 1,
      myReactions: hasIt ? prev.myReactions.filter((r) => r !== type) : [...prev.myReactions, type],
    }));

    if (hasIt) {
      removeReaction.mutate({ id: repoId, type });
    } else {
      addReaction.mutate({ id: repoId, data: { type } });
    }
  };

  return (
    <div className={cn("flex items-center gap-1", className)}>
      {REACTIONS.map((r) => {
        const count = optimistic[r.type];
        const active = optimistic.myReactions.includes(r.type);
        return (
          <Tooltip key={r.type}>
            <TooltipTrigger asChild>
              <button
                onClick={() => toggle(r.type)}
                className={cn(
                  "flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-medium border transition-all select-none",
                  active
                    ? "border-primary/50 bg-primary/10 text-primary"
                    : "border-border text-muted-foreground hover:border-primary/30 hover:bg-muted hover:text-foreground"
                )}
              >
                <span>{r.emoji}</span>
                {count > 0 && <span className="tabular-nums">{count}</span>}
              </button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{r.tooltip(count)}</p>
            </TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
}
