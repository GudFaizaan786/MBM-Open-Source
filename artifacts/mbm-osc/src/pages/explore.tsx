import { AppLayout } from "@/components/layout/app-layout";
import { useListRepos, RepoType } from "@workspace/api-client-react";
import { RepoCard } from "@/components/repo-card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Search, FilterX } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";

export default function Explore() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [type, setType] = useState<RepoType | undefined>(undefined);
  
  const { data: repos, isLoading } = useListRepos({
    search: debouncedSearch || undefined,
    type
  });

  const types: { value: RepoType; label: string; color: string }[] = [
    { value: RepoType.assignment, label: "Assignments", color: "text-blue-500 border-blue-500/30 hover:bg-blue-500/10" },
    { value: RepoType.note, label: "Notes", color: "text-green-500 border-green-500/30 hover:bg-green-500/10" },
    { value: RepoType.project, label: "Projects", color: "text-purple-500 border-purple-500/30 hover:bg-purple-500/10" },
    { value: RepoType.skill, label: "Skills", color: "text-orange-500 border-orange-500/30 hover:bg-orange-500/10" }
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Explore</h1>
          <p className="text-muted-foreground mt-1">Discover what your peers are building and sharing.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search repositories..." 
              className="pl-9 bg-card border-border"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant={!type ? "secondary" : "outline"}
              onClick={() => setType(undefined)}
              size="sm"
            >
              All
            </Button>
            {types.map(t => (
              <Button
                key={t.value}
                variant="outline"
                size="sm"
                className={`${type === t.value ? 'bg-primary/20 border-primary text-primary' : t.color}`}
                onClick={() => setType(t.value)}
              >
                {t.label}
              </Button>
            ))}
            {(search || type) && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => { setSearch(""); setType(undefined); }}
                className="text-muted-foreground"
              >
                <FilterX className="h-4 w-4 mr-1" />
                Clear
              </Button>
            )}
          </div>
        </div>

        <div>
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-40 w-full" />)}
            </div>
          ) : repos && repos.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {repos.map(repo => (
                <RepoCard key={repo.id} repo={repo} />
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-card border border-border rounded-lg">
              <Search className="h-10 w-10 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-1">No repositories found</h3>
              <p className="text-muted-foreground">Try adjusting your search or filters.</p>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
