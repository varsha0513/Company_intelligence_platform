import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { RefreshCw, Search, X, ArrowRightLeft } from "lucide-react";
import { CompanyCard } from "@/components/CompanyCard";
import { ProfileAvatar } from "@/components/profile/ProfileAvatar";
import { useCompanies } from "@/lib/companyApi";
import { useProfile } from "@/context/ProfileContext";
import { SmartSortBar, type SortField, type SortDir } from "@/components/home/SmartSortBar";
import { sortCompanies, computeResumeMatchScores } from "@/components/home/sortUtils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      {
        title:
          "Karunya Institute of Technology and Sciences Companies Research & Placement Analytics Portal",
      },
      {
        name: "description",
        content: "Your strategic edge for campus placements.",
      },
    ],
  }),
  component: IndexPage,
});

function IndexPage() {
  const navigate = useNavigate();
  const { data: companies = [], isLoading, isError, error, refetch } = useCompanies();
  const { profile: studentProfile } = useProfile();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [showLoading, setShowLoading] = useState(true);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput), 200);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    const t = setTimeout(() => setShowLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const resumeMatchScores = useMemo(() => {
    if (!studentProfile || studentProfile.skills.length === 0) return null;
    return computeResumeMatchScores(companies, studentProfile.skills);
  }, [companies, studentProfile]);

  const searched = useMemo(() => {
    if (!search) return companies;
    const q = search.toLowerCase();
    return companies.filter((c) =>
      c.name.toLowerCase().includes(q) ||
      c.short_name.toLowerCase().includes(q) ||
      c.headquarters_address.toLowerCase().includes(q),
    );
  }, [companies, search]);

  const sorted = useMemo(() => {
    return sortCompanies(searched, sortField, sortDir, resumeMatchScores);
  }, [searched, sortField, sortDir, resumeMatchScores]);

  const handleSortChange = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "desc" ? "asc" : "desc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="mb-3">
                <span className="inline-flex items-center rounded-full bg-accent px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-accent-foreground">
                  KITS · Intelligence Platform
                </span>
              </div>
              <h1 className="font-heading text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                Karunya Institute of Technology and Sciences Companies Research &amp; Placement
                Analytics Portal
              </h1>
              <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
                Your strategic edge for campus placements.
              </p>
              <div className="mt-6 max-w-2xl relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search companies by name, location…"
                  className="w-full rounded-lg border border-input bg-card py-2.5 pl-9 pr-9 text-sm outline-none focus:border-[#F5A623] focus:ring-2 focus:ring-[#F5A623]/20"
                />
                {searchInput && (
                  <button
                    onClick={() => setSearchInput("")}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 hover:bg-secondary"
                    aria-label="Clear"
                  >
                    <X className="h-4 w-4 text-muted-foreground" />
                  </button>
                )}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  onClick={() => navigate({ to: "/compare" })}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
                >
                  <ArrowRightLeft className="h-4 w-4" />
                  Compare Companies
                </button>
              </div>
            </div>
            <div className="shrink-0 pt-1">
              <ProfileAvatar />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <SmartSortBar
          totalCompanies={companies.length}
          sort={{ field: sortField, dir: sortDir }}
          onSortChange={handleSortChange}
        />

        {isLoading && showLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-44 rounded-xl border border-border bg-secondary/40 animate-pulse"
              />
            ))}
          </div>
        ) : isError ? (
          <div className="rounded-xl border border-border bg-card p-10 text-center">
            <p className="text-sm text-red-600 font-medium">Failed to load companies</p>
            <p className="mt-1 text-xs text-muted-foreground max-w-md mx-auto">
              {error instanceof Error ? error.message : "Unknown error"}
            </p>
            <button
              onClick={() => refetch()}
              className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Retry
            </button>
          </div>
        ) : sorted.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
            <p className="text-sm text-muted-foreground">No companies match your current selection.</p>
            <button
              onClick={() => {
                setSearchInput("");
                setSortField(null);
              }}
              className="mt-3 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              Reset
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {sorted.map((c) => (
              <CompanyCard key={c.company_id} company={c} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
