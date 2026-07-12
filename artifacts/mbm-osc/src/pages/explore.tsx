import { AppLayout } from "@/components/layout/app-layout";
import { useListRepos, useGetMe, RepoType } from "@workspace/api-client-react";
import { RepoCard } from "@/components/repo-card";
import { SubjectFilter } from "@/components/subject-filter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useRef } from "react";
import { Search, FilterX, Tag, Loader2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";

const PAGE_SIZE = 20;

export default function Explore() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [type, setType] = useState<RepoType | undefined>(undefined);
  const [subject, setSubject] = useState<string | undefined>(undefined);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const { data: me } = useGetMe();

  const { data: repos, isLoading } = useListRepos({
    search: debouncedSearch || undefined,
    type,
    subject,
  });

  // Reset visible count when filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [debouncedSearch, type, subject]);

  // Sentinel observer — reveal more items as user scrolls down
  useEffect(() => {
    if (!repos || repos.length <= PAGE_SIZE) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setVisibleCount((c) => Math.min(c + PAGE_SIZE, repos.length));
        }
      },
      { threshold: 0.1, rootMargin: "200px" }
    );
    const el = sentinelRef.current;
    if (el) observer.observe(el);
    return () => observer.disconnect();
  }, [repos]);

  const types: { value: RepoType; label: string; color: string }[] = [
    { value: RepoType.assignment, label: "Assignments", color: "text-blue-500 border-blue-500/30 hover:bg-blue-500/10" },
    { value: RepoType.note, label: "Notes", color: "text-green-500 border-green-500/30 hover:bg-green-500/10" },
    { value: RepoType.project, label: "Projects", color: "text-purple-500 border-purple-500/30 hover:bg-purple-500/10" },
    { value: RepoType.skill, label: "Skills", color: "text-orange-500 border-orange-500/30 hover:bg-orange-500/10" }
  ];

  const hasFilters = !!(search || type || subject);
  const visibleRepos = repos?.slice(0, visibleCount) ?? [];
  const hasMore = !!repos && visibleCount < repos.length;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Explore</h1>
            <p className="text-muted-foreground mt-1">Discover what your peers are building and sharing.</p>
          </div>
          {repos && (
            <p className="text-sm text-muted-foreground hidden sm:block">
              <span className="font-semibold text-foreground">{repos.length}</span> repositories
            </p>
          )}
        </div>

        {/* Search + type filter */}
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
                onClick={() => setType(type === t.value ? undefined : t.value)}
              >
                {t.label}
              </Button>
            ))}
            {hasFilters && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => { setSearch(""); setType(undefined); setSubject(undefined); }}
                className="text-muted-foreground"
              >
                <FilterX className="h-4 w-4 mr-1" />
                Clear
              </Button>
            )}
          </div>
        </div>

        {/* Subject filter — only shown when user's branch is known */}
        {me?.branch && (
          <SubjectFilter
            selected={subject}
            onSelect={setSubject}
            branch={me.branch}
          />
        )}

        {/* Active filters summary */}
        {(subject || type) && (
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <Tag className="h-3.5 w-3.5" />
            <span>Filtering by:</span>
            {type && (
              <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full text-xs font-medium">
                {type}
              </span>
            )}
            {subject && (
              <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full text-xs font-mono font-medium">
                {subject}
              </span>
            )}
            {repos && (
              <span className="ml-auto font-semibold text-foreground">
                {repos.length} result{repos.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>
        )}

        <div>
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-40 w-full" />)}
            </div>
          ) : visibleRepos.length > 0 ? (
            <>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {visibleRepos.map(repo => (
                  <RepoCard key={repo.id} repo={repo} />
                ))}
              </div>
              {/* Sentinel for incremental reveal */}
              <div ref={sentinelRef} className="h-8 flex items-center justify-center mt-4">
                {hasMore && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
              </div>
            </>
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
