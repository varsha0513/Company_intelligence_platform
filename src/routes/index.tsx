import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { RefreshCw, Search, X } from "lucide-react";
import { CompanyCard } from "@/components/CompanyCard";
import { useCompanies } from "@/lib/companyApi";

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

const FILTERS = ["All", "Super Dream", "Dream", "Standard", "Regular"] as const;
const FILTER_COLORS: Record<string, string> = {
  All: "bg-secondary text-secondary-foreground border-border",
  "Super Dream": "bg-[#A78BFA]/15 text-[#A78BFA] border-[#A78BFA]/30",
  Dream: "bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/30",
  Standard: "bg-[#34D399]/15 text-[#34D399] border-[#34D399]/30",
  Regular: "bg-[#FBBF24]/15 text-[#FBBF24] border-[#FBBF24]/30",
};

function IndexPage() {
  const { data: companies = [], isLoading, isError, error, refetch } = useCompanies();
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [showLoading, setShowLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput), 200);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    const t = setTimeout(() => setShowLoading(false), 500);
    return () => clearTimeout(t);
  }, []);

  const counts = useMemo(() => {
    const acc: Record<string, number> = { All: companies.length };
    for (const c of companies) acc[c.company_type] = (acc[c.company_type] ?? 0) + 1;
    return acc;
  }, [companies]);

  const filtered = useMemo(() => {
    return companies.filter((c) => {
      if (filter !== "All" && c.company_type !== filter) return false;
      if (!search) return true;
      const q = search.toLowerCase();
      return (
        c.name.toLowerCase().includes(q) ||
        c.short_name.toLowerCase().includes(q) ||
        c.headquarters_address.toLowerCase().includes(q)
      );
    });
  }, [companies, filter, search]);

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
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
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-wrap gap-2 mb-6">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all ${
                filter === f
                  ? FILTER_COLORS[f] + " ring-2 ring-offset-1 ring-[#F5A623]/40"
                  : "bg-card text-muted-foreground border-border hover:bg-secondary"
              }`}
            >
              {f}
              <span className="rounded-full bg-background/60 px-1.5 text-[10px] font-semibold">
                {counts[f] ?? 0}
              </span>
            </button>
          ))}
        </div>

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
        ) : filtered.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-card p-10 text-center">
            <p className="text-sm text-muted-foreground">No companies match your filters.</p>
            <button
              onClick={() => {
                setSearchInput("");
                setFilter("All");
              }}
              className="mt-3 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
            >
              Reset
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filtered.map((c) => (
              <CompanyCard key={c.company_id} company={c} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
