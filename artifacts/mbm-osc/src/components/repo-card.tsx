import { Link } from "wouter";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Repo, useStarRepo, useUnstarRepo, getListReposQueryKey } from "@workspace/api-client-react";
import { RepoBadge } from "./ui/repo-badge";
import { Star, BookOpen, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";

export function RepoCard({ repo }: { repo: Repo }) {
  const queryClient = useQueryClient();
  const starMutation = useStarRepo({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListReposQueryKey() });
        queryClient.invalidateQueries({ queryKey: [`/api/repos/${repo.id}`] });
      }
    }
  });
  const unstarMutation = useUnstarRepo({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListReposQueryKey() });
        queryClient.invalidateQueries({ queryKey: [`/api/repos/${repo.id}`] });
      }
    }
  });

  const toggleStar = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (repo.isStarredByMe) {
      unstarMutation.mutate({ id: repo.id });
    } else {
      starMutation.mutate({ id: repo.id });
    }
  };

  return (
    <Link href={`/repo/${repo.id}`}>
      <Card className="group h-full flex flex-col border-border bg-card hover:border-primary/50 transition-colors cursor-pointer overflow-hidden">
        <CardHeader className="p-4 pb-2 flex-row justify-between items-start space-y-0">
          <div className="space-y-1.5 flex-1 min-w-0 pr-4">
            <div className="flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-muted-foreground shrink-0" />
              <h3 className="font-semibold text-lg truncate group-hover:text-primary transition-colors">
                {repo.name}
              </h3>
            </div>
            <RepoBadge type={repo.type} />
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            className={`shrink-0 -mr-2 -mt-2 ${repo.isStarredByMe ? 'text-yellow-500' : 'text-muted-foreground hover:text-yellow-500'}`}
            onClick={toggleStar}
          >
            <Star className={`h-4 w-4 ${repo.isStarredByMe ? 'fill-current' : ''}`} />
          </Button>
        </CardHeader>
        <CardContent className="p-4 pt-2 flex-1">
          <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
            {repo.description || "No description provided."}
          </p>
          {repo.subject && (
            <div className="text-xs text-muted-foreground mb-3 font-mono bg-muted inline-block px-2 py-1 rounded">
              {repo.subject}
            </div>
          )}
        </CardContent>
        <CardFooter className="p-4 pt-0 flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-2">
            <Avatar className="h-5 w-5 border border-border">
              <AvatarImage src={repo.ownerAvatarUrl || undefined} />
              <AvatarFallback className="text-[10px]">{repo.ownerDisplayName.charAt(0)}</AvatarFallback>
            </Avatar>
            <span className="truncate max-w-[100px]">{repo.ownerDisplayName}</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <Star className="h-3 w-3" /> {repo.starCount}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              {formatDistanceToNow(new Date(repo.updatedAt), { addSuffix: true })}
            </span>
          </div>
        </CardFooter>
      </Card>
    </Link>
  );
}
