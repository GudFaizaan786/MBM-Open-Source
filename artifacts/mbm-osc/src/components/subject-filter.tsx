import { useListSubjects } from "@workspace/api-client-react";
import { cn } from "@/lib/utils";

interface SubjectFilterProps {
  selected: string | undefined;
  onSelect: (code: string | undefined) => void;
  branch?: string;
}

export function SubjectFilter({ selected, onSelect, branch }: SubjectFilterProps) {
  const { data: subjects, isLoading } = useListSubjects(branch ? { branch } : {});

  if (isLoading || !subjects || subjects.length === 0) return null;

  const bySemester = subjects.reduce<Record<number, typeof subjects>>((acc, s) => {
    const sem = s.semester ?? 0;
    if (!acc[sem]) acc[sem] = [];
    acc[sem].push(s);
    return acc;
  }, {});

  const semesters = Object.keys(bySemester)
    .map(Number)
    .sort((a, b) => a - b);

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground px-1">Subject</p>
      <div className="overflow-x-auto pb-1 scrollbar-none">
        <div className="flex gap-1.5 min-w-max">
          <button
            onClick={() => onSelect(undefined)}
            className={cn(
              "px-3 py-1.5 rounded-full text-xs font-medium border transition-colors shrink-0",
              !selected
                ? "bg-primary text-primary-foreground border-primary"
                : "border-border text-muted-foreground hover:text-foreground hover:border-primary/40"
            )}
          >
            All Subjects
          </button>
          {semesters.map((sem) =>
            bySemester[sem].map((s) => (
              <button
                key={s.code}
                onClick={() => onSelect(selected === s.code ? undefined : s.code)}
                title={s.name}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-medium border transition-colors shrink-0",
                  selected === s.code
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border text-muted-foreground hover:text-foreground hover:border-primary/40"
                )}
              >
                <span className="font-mono">{s.code}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
