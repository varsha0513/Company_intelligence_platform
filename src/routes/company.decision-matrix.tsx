import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState, useCallback, useEffect } from "react";
import { RefreshCw, RotateCcw } from "lucide-react";
import { DecisionSlider } from "@/components/decision/DecisionSlider";
import { RecommendationCard } from "@/components/decision/RecommendationCard";
import { RankingTable } from "@/components/decision/RankingTable";
import { useAllCompanyProfiles } from "@/lib/allProfilesApi";
import {
  ATTRIBUTES,
  extractCompanyScores,
  rankCompanies,
  generateExplanation,
  getTopReasons,
  loadPreferences,
  savePreferences,
  DEFAULT_WEIGHTS,
  type CompanyScores,
} from "@/lib/decisionMatrix";

export const Route = createFileRoute("/company/decision-matrix")({
  component: DecisionMatrixPage,
});

function DecisionMatrixPage() {
  const { data: companies = [], isLoading, isError, error, refetch } = useAllCompanyProfiles();
  const [weights, setWeights] = useState<Record<string, number>>(() => ({
    ...DEFAULT_WEIGHTS,
    ...loadPreferences(),
  }));

  useEffect(() => {
    savePreferences(weights);
  }, [weights]);

  const handleWeightChange = useCallback((key: string, value: number) => {
    setWeights((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleReset = useCallback(() => {
    setWeights({ ...DEFAULT_WEIGHTS });
  }, []);

  const scoredCompanies: CompanyScores[] = useMemo(() => {
    return companies.map((c) => ({
      companyId: c.companyId,
      name: c.name,
      shortName: c.shortName,
      logoUrl: c.logoUrl,
      scores: extractCompanyScores(c.profile, c.companyId, c.name, c.shortName, c.logoUrl),
      weightedScore: 0,
    }));
  }, [companies]);

  const ranked = useMemo(
    () => rankCompanies(scoredCompanies, weights),
    [scoredCompanies, weights],
  );

  const topRec = ranked[0];
  const topReason = topRec
    ? generateExplanation(topRec.name, topRec.scores, weights)
    : "";

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="h-8 w-48 rounded bg-secondary/40 animate-pulse mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-96 rounded-xl bg-secondary/40 animate-pulse" />
          <div className="h-96 rounded-xl bg-secondary/40 animate-pulse" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="rounded-xl border border-border bg-card p-10 text-center">
          <p className="text-sm text-red-600 font-medium">Failed to load company data</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {error instanceof Error ? error.message : "Unknown error"}
          </p>
          <button
            onClick={() => refetch()}
            className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-heading text-xl font-semibold text-foreground">Decision Matrix</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Prioritize what matters to you and find your best-fit company
          </p>
        </div>
        <button
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-secondary"
        >
          <RotateCcw className="h-3 w-3" /> Reset
        </button>
      </div>

      {topRec && (
        <div className="mb-6">
          <RecommendationCard
            name={topRec.name}
            logoUrl={topRec.logoUrl}
            matchPercent={Math.round((topRec.weightedScore / 10) * 100)}
            reason={topReason}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-4">
            Your Priorities
          </p>
          <div className="space-y-4">
            {ATTRIBUTES.map((attr) => (
              <DecisionSlider
                key={attr.key}
                attributeKey={attr.key}
                label={attr.label}
                iconName={attr.icon}
                value={weights[attr.key] ?? 5}
                onChange={handleWeightChange}
              />
            ))}
          </div>
        </div>

        <div>
          <RankingTable ranked={ranked} weights={weights} />
        </div>
      </div>
    </div>
  );
}
