import { ChevronDown, ChevronUp, DollarSign, BookOpen, FileText, Target, TrendingUp, Clock } from "lucide-react";
import { useProfile } from "@/context/ProfileContext";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export type SortField = "salary" | "learning" | "resumeMatch" | "interviewDifficulty" | "popularity" | "recentlyAdded";
export type SortDir = "asc" | "desc";

export interface SortState {
  field: SortField | null;
  dir: SortDir;
}

const SORT_OPTIONS: { field: SortField; label: string; icon: any }[] = [
  { field: "salary", label: "Salary", icon: DollarSign },
  { field: "learning", label: "Learning", icon: BookOpen },
  { field: "resumeMatch", label: "Resume Match", icon: FileText },
  { field: "interviewDifficulty", label: "Interview Difficulty", icon: Target },
  { field: "popularity", label: "Popularity", icon: TrendingUp },
  { field: "recentlyAdded", label: "Recently Added", icon: Clock },
];

interface Props {
  totalCompanies: number;
  sort: SortState;
  onSortChange: (field: SortField) => void;
}

export function SmartSortBar({ totalCompanies, sort, onSortChange }: Props) {
  const { hasProfile } = useProfile();

  const isActive = (field: SortField) => sort.field === field;

  return (
    <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
      {/* All chip — fixed on left */}
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground">
        All
        <span className="rounded-full bg-background/60 px-1.5 text-[10px] font-semibold text-muted-foreground">
          {totalCompanies}
        </span>
      </span>

      <div className="h-5 w-px bg-border shrink-0" />

      {/* Sort chips */}
      <div className="flex items-center gap-2">
        {SORT_OPTIONS.map((opt) => {
          const active = isActive(opt.field);
          const Icon = opt.icon;

          const chip = (
            <button
              key={opt.field}
              onClick={() => onSortChange(opt.field)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all whitespace-nowrap ${
                active
                  ? "border-primary bg-primary/10 text-primary ring-1 ring-primary/30"
                  : "border-border bg-card text-muted-foreground hover:bg-secondary hover:text-foreground"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {opt.label}
              {active && (
                sort.dir === "desc" ? (
                  <ChevronDown className="h-3 w-3" />
                ) : (
                  <ChevronUp className="h-3 w-3" />
                )
              )}
            </button>
          );

          // Resume Match disabled when no resume
          if (opt.field === "resumeMatch" && !hasProfile) {
            return (
              <Tooltip key={opt.field}>
                <TooltipTrigger asChild>
                  <span
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground/50 cursor-not-allowed whitespace-nowrap"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Resume Match
                  </span>
                </TooltipTrigger>
                <TooltipContent side="bottom" className="max-w-48 text-center text-xs">
                  Upload your resume to enable Resume Match sorting.
                </TooltipContent>
              </Tooltip>
            );
          }

          return chip;
        })}
      </div>
    </div>
  );
}
