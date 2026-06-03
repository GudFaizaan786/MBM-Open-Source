import { Badge } from "@/components/ui/badge";
import { RepoType } from "@workspace/api-client-react";

export function RepoBadge({ type }: { type: string }) {
  let colorClass = "bg-gray-500 text-white";
  
  switch (type) {
    case RepoType.assignment:
      colorClass = "bg-blue-500/10 text-blue-500 border-blue-500/20";
      break;
    case RepoType.note:
      colorClass = "bg-green-500/10 text-green-500 border-green-500/20";
      break;
    case RepoType.project:
      colorClass = "bg-purple-500/10 text-purple-500 border-purple-500/20";
      break;
    case RepoType.skill:
      colorClass = "bg-orange-500/10 text-orange-500 border-orange-500/20";
      break;
  }

  return (
    <Badge variant="outline" className={`${colorClass} uppercase text-[10px] tracking-wider font-semibold border`}>
      {type}
    </Badge>
  );
}
