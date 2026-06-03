import { Link } from "wouter";
import { ActivityItem as ActivityData, ActivityItemType } from "@workspace/api-client-react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Star, Upload, PlusCircle } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export function ActivityItem({ item }: { item: ActivityData }) {
  const getIcon = () => {
    switch (item.type) {
      case ActivityItemType.star:
        return <Star className="h-4 w-4 text-yellow-500 fill-current" />;
      case ActivityItemType.upload:
        return <Upload className="h-4 w-4 text-blue-500" />;
      case ActivityItemType.create_repo:
        return <PlusCircle className="h-4 w-4 text-green-500" />;
      default:
        return <Star className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getActionText = () => {
    switch (item.type) {
      case ActivityItemType.star:
        return "starred";
      case ActivityItemType.upload:
        return "contributed to";
      case ActivityItemType.create_repo:
        return "created";
      default:
        return "interacted with";
    }
  };

  return (
    <div className="flex items-start gap-4 py-4 border-b border-border/50 last:border-0">
      <Link href={`/u/${item.username}`}>
        <Avatar className="h-10 w-10 border border-border cursor-pointer hover:ring-2 hover:ring-primary hover:ring-offset-2 hover:ring-offset-background transition-all">
          <AvatarImage src={item.avatarUrl || undefined} />
          <AvatarFallback>{item.displayName.charAt(0)}</AvatarFallback>
        </Avatar>
      </Link>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground">
          <Link href={`/u/${item.username}`} className="font-semibold hover:text-primary transition-colors">
            {item.displayName}
          </Link>{" "}
          <span className="text-muted-foreground">{getActionText()}</span>{" "}
          <Link href={`/repo/${item.repoId}`} className="font-semibold hover:text-primary transition-colors">
            {item.repoName}
          </Link>
        </p>
        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
          {getIcon()}
          {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
        </p>
      </div>
    </div>
  );
}
