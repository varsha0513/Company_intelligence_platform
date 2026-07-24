import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { RefreshCw } from "lucide-react";
import { useCompanyProfile } from "@/lib/companyApi";
import { useCompany } from "@/context/CompanyContext";
import {
  inferFailureCategories,
  calculateReadiness,
  generateTimeline,
  generateCommonMistakes,
  generateImprovementTips,
  generateAIInsight,
} from "@/lib/failureAnalysis";
import { FailureCard } from "@/components/failure/FailureCard";
import { FailureSummary } from "@/components/failure/FailureSummary";
import { FailureChart } from "@/components/failure/FailureChart";
import { InterviewChecklist } from "@/components/failure/InterviewChecklist";
import { Timeline } from "@/components/failure/Timeline";
import { AIInsight } from "@/components/failure/AIInsight";
import { CommonMistakes } from "@/components/failure/CommonMistakes";
import { ImprovementPlan } from "@/components/failure/ImprovementPlan";
import { ReadinessGauge } from "@/components/failure/ReadinessGauge";

export const Route = createFileRoute("/company/failure-analysis")({
  component: FailureAnalysisPage,
});

function FailureAnalysisPage() {
  const { selected } = useCompany();
  const { data, isLoading, isError, error, refetch } = useCompanyProfile(selected?.companyId ?? null);

  const profile = data?.profile as unknown as Record<string, unknown> | undefined;

  const categories = useMemo(
    () => (profile ? inferFailureCategories(profile) : []),
    [profile],
  );

  const readiness = useMemo(() => calculateReadiness(categories), [categories]);

  const weeks = useMemo(() => generateTimeline(categories), [categories]);

  const mistakes = useMemo(
    () => (profile ? generateCommonMistakes(profile) : []),
    [profile],
  );

  const tips = useMemo(() => generateImprovementTips(categories), [categories]);

  const insight = useMemo(
    () =>
      profile
        ? generateAIInsight(
            String(profile.name ?? selected?.companyName ?? "this company"),
            categories,
            readiness,
          )
        : "",
    [profile, categories, readiness, selected],
  );

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="h-8 w-56 rounded bg-secondary/40 animate-pulse mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-64 rounded-xl bg-secondary/40 animate-pulse" />
          <div className="h-64 rounded-xl bg-secondary/40 animate-pulse" />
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

  if (!profile) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="rounded-xl border border-border bg-card p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Select a company to view failure analysis.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="mb-6">
        <h1 className="font-heading text-xl font-semibold text-foreground">
          Why Students Fail Here
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Data-driven analysis of why candidates get rejected from{" "}
          {String(profile.name ?? selected?.companyName ?? "this company")}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <AIInsight insight={insight} />
          <FailureSummary categories={categories} />
          <FailureChart categories={categories} />
          <div className="space-y-3">
            <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground px-1">
              Detailed Risk Analysis
            </p>
            {categories.map((cat, i) => (
              <FailureCard key={cat.id} category={cat} index={i} />
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <ReadinessGauge score={readiness} />
          <InterviewChecklist />
          <Timeline weeks={weeks} />
          <CommonMistakes mistakes={mistakes} />
          <ImprovementPlan tips={tips} />
        </div>
      </div>
    </div>
  );
}
