import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useCallback, useMemo, useEffect } from "react";
import { ArrowLeft, ArrowRightLeft, RefreshCw, BarChart3 } from "lucide-react";
import { useCompanies, useCompanyProfile, useCompanySkills } from "@/lib/companyApi";
import { compareCompanies, recalcDecisionMatrix, updateResumeMatch, type ComparisonResult } from "@/lib/companyComparator";
import { useProfile } from "@/context/ProfileContext";
import { CompanySelector } from "@/components/compare/CompanySelector";
import { OverviewComparison } from "@/components/compare/OverviewComparison";
import { WorkCultureComparison } from "@/components/compare/WorkCultureComparison";
import { CareerGrowthComparison } from "@/components/compare/CareerGrowthComparison";
import { TechnologyComparison } from "@/components/compare/TechnologyComparison";
import { SkillDifficultyComparison } from "@/components/compare/SkillDifficultyComparison";
import { InterviewDifficultyComparison } from "@/components/compare/InterviewDifficultyComparison";
import { PreparationEffortComparison } from "@/components/compare/PreparationEffortComparison";
import { WorkFlexibilityComparison } from "@/components/compare/WorkFlexibilityComparison";
import { LearningOpportunitiesComparison } from "@/components/compare/LearningOpportunitiesComparison";
import { BrandReputationComparison } from "@/components/compare/BrandReputationComparison";
import { ESGStabilityComparison } from "@/components/compare/ESGStabilityComparison";
import { ProsCons } from "@/components/compare/ProsCons";
import { BestFor } from "@/components/compare/BestFor";
import { SmartRecommendation } from "@/components/compare/SmartRecommendation";
import { DecisionMatrixSliders } from "@/components/compare/DecisionMatrixSliders";
import { InterviewReadinessDiff } from "@/components/compare/InterviewReadinessDiff";
import { ResumeMatchDiff } from "@/components/compare/ResumeMatchDiff";
import { FinalDecisionCard } from "@/components/compare/FinalDecisionCard";

export const Route = createFileRoute("/compare")({
  component: ComparePage,
});

function ComparePage() {
  const navigate = useNavigate();
  const { data: companies = [], isLoading: companiesLoading, isError, error, refetch } = useCompanies();
  const { profile: studentProfile } = useProfile();

  const [companyAId, setCompanyAId] = useState<number | null>(null);
  const [companyBId, setCompanyBId] = useState<number | null>(null);
  const [showComparison, setShowComparison] = useState(false);
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [weights, setWeights] = useState<Record<string, number> | null>(null);
  const [activeSection, setActiveSection] = useState("overview");

  const { data: profileA, isLoading: loadingA } = useCompanyProfile(companyAId);
  const { data: profileB, isLoading: loadingB } = useCompanyProfile(companyBId);
  const { data: skillsA, isLoading: skillsLoadingA } = useCompanySkills(companyAId);
  const { data: skillsB, isLoading: skillsLoadingB } = useCompanySkills(companyBId);

  const companyA = useMemo(
    () => companies.find((c) => c.company_id === companyAId) ?? null,
    [companies, companyAId],
  );
  const companyB = useMemo(
    () => companies.find((c) => c.company_id === companyBId) ?? null,
    [companies, companyBId],
  );

  const handleCompare = useCallback(() => {
    if (!companyAId || !companyBId || !profileA || !profileB || !skillsA || !skillsB) return;
    const res = compareCompanies({
      companyA: {
        id: companyAId,
        name: companyA?.name ?? "Company A",
        shortName: companyA?.short_name ?? companyA?.name ?? "A",
        logoUrl: companyA?.logo_url ?? "",
        profile: profileA.profile as Record<string, unknown>,
        skills: skillsA.skills,
      },
      companyB: {
        id: companyBId,
        name: companyB?.name ?? "Company B",
        shortName: companyB?.short_name ?? companyB?.name ?? "B",
        logoUrl: companyB?.logo_url ?? "",
        profile: profileB.profile as Record<string, unknown>,
        skills: skillsB.skills,
      },
    });

    // Check for global student profile
    if (studentProfile && studentProfile.skills.length > 0) {
      updateResumeMatch(res, studentProfile.skills, companyA?.name ?? "A", companyB?.name ?? "B", skillsA.skills, skillsB.skills);
    }

    setResult(res);
    setShowComparison(true);
    setActiveSection("overview");
  }, [companyAId, companyBId, profileA, profileB, skillsA, skillsB, companyA, companyB, studentProfile]);

  const handleWeightChange = useCallback((newWeights: Record<string, number>) => {
    setWeights(newWeights);
    if (result) {
      setResult(recalcDecisionMatrix(result, newWeights));
    }
  }, [result]);

  const isLoading = loadingA || loadingB || skillsLoadingA || skillsLoadingB;

  const sections = [
    { id: "overview", label: "Overview" },
    { id: "culture", label: "Work Culture" },
    { id: "growth", label: "Career Growth" },
    { id: "tech", label: "Technology" },
    { id: "skills", label: "Skills" },
    { id: "interview", label: "Interview" },
    { id: "flexibility", label: "Flexibility" },
    { id: "learning", label: "Learning" },
    { id: "brand", label: "Brand" },
    { id: "esg", label: "ESG" },
    { id: "proscons", label: "Pros & Cons" },
    { id: "recommendation", label: "Recommendation" },
  ];

  if (companiesLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="h-32 rounded-xl bg-secondary/40 animate-pulse" />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen bg-background">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="rounded-xl border border-border bg-card p-10 text-center">
            <p className="text-sm text-red-600 font-medium">Failed to load companies</p>
            <p className="mt-1 text-xs text-muted-foreground">
              {error instanceof Error ? error.message : "Unknown error"}
            </p>
            <button onClick={() => refetch()} className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:opacity-90">
              <RefreshCw className="h-3.5 w-3.5" /> Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate({ to: "/" })}
            className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors mb-3"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Companies
          </button>
          <div className="flex items-center gap-3 mb-1">
            <BarChart3 className="h-6 w-6 text-primary" />
            <h1 className="font-heading text-xl font-semibold text-foreground sm:text-2xl">
              Smart Company Comparator
            </h1>
          </div>
          <p className="text-xs text-muted-foreground max-w-2xl">
            Compare any two companies side-by-side across 18 dimensions and find the best fit for your career.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Company selection */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-4 items-center mb-6">
          <CompanySelector
            companies={companies}
            selectedId={companyAId}
            onChange={setCompanyAId}
            placeholder="Select Company A"
            side="A"
          />
          <div className="flex items-center justify-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <ArrowRightLeft className="h-5 w-5 text-primary" />
            </div>
          </div>
          <CompanySelector
            companies={companies}
            selectedId={companyBId}
            onChange={setCompanyBId}
            placeholder="Select Company B"
            side="B"
          />
        </div>

        <div className="text-center mb-8">
          <button
            onClick={handleCompare}
            disabled={!companyAId || !companyBId || companyAId === companyBId || isLoading}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed transition-opacity"
          >
            {isLoading ? (
              <><RefreshCw className="h-4 w-4 animate-spin" /> Loading...</>
            ) : (
              <><BarChart3 className="h-4 w-4" /> Compare Companies</>
            )}
          </button>
        </div>

        {showComparison && result && (
          <div className="flex gap-6">
            {/* Main content */}
            <div className="flex-1 min-w-0 space-y-6">
              {/* Section nav */}
              <div className="flex flex-wrap gap-1.5 pb-1 overflow-x-auto">
                {sections.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setActiveSection(s.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                      activeSection === s.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary/60 text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {activeSection === "overview" && (
                <>
                  <OverviewComparison
                    nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                    logoA={companyA?.logo_url ?? ""} logoB={companyB?.logo_url ?? ""}
                    overview={result.overview}
                  />
                  <TechnologyComparison
                    nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                    tech={result.technology}
                  />
                  <FinalDecisionCard
                    nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                    logoA={companyA?.logo_url ?? ""} logoB={companyB?.logo_url ?? ""}
                    decision={result.finalDecision}
                  />
                </>
              )}

              {activeSection === "culture" && (
                <WorkCultureComparison
                  nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                  culture={result.workCulture}
                />
              )}

              {activeSection === "growth" && (
                <CareerGrowthComparison
                  nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                  growth={result.careerGrowth}
                />
              )}

              {activeSection === "tech" && (
                <TechnologyComparison
                  nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                  tech={result.technology}
                />
              )}

              {activeSection === "skills" && (
                <SkillDifficultyComparison
                  nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                  skills={result.skillDifficulty}
                />
              )}

              {activeSection === "interview" && (
                <div className="space-y-6">
                  <InterviewDifficultyComparison
                    nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                    interview={result.interviewDifficulty}
                  />
                  <PreparationEffortComparison
                    nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                    effort={result.preparationEffort}
                  />
                  <InterviewReadinessDiff
                    nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                    diff={result.interviewReadinessDiff}
                  />
                </div>
              )}

              {activeSection === "flexibility" && (
                <div className="space-y-6">
                  <WorkFlexibilityComparison
                    nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                    flexibility={result.workFlexibility}
                  />
                  <LearningOpportunitiesComparison
                    nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                    learning={result.learningOpportunities}
                  />
                </div>
              )}

              {activeSection === "learning" && (
                <LearningOpportunitiesComparison
                  nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                  learning={result.learningOpportunities}
                />
              )}

              {activeSection === "brand" && (
                <BrandReputationComparison
                  nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                  brand={result.brandReputation}
                />
              )}

              {activeSection === "esg" && (
                <div className="space-y-6">
                  <ESGStabilityComparison
                    nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                    esg={result.esgStability}
                  />
                  <BrandReputationComparison
                    nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                    brand={result.brandReputation}
                  />
                </div>
              )}

              {activeSection === "proscons" && (
                <div className="space-y-6">
                  <ProsCons
                    nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                    proscons={result.prosCons}
                  />
                  <BestFor
                    nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                    bestFor={result.bestFor}
                  />
                  <ResumeMatchDiff
                    nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                    diff={result.resumeMatchDiff}
                  />
                </div>
              )}

              {activeSection === "recommendation" && (
                <div className="space-y-6">
                  <SmartRecommendation
                    nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                    logoA={companyA?.logo_url ?? ""} logoB={companyB?.logo_url ?? ""}
                    recommendation={result.smartRecommendation}
                  />
                  <DecisionMatrixSliders
                    nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                    scoresA={result.decisionMatrix.scoresA}
                    scoresB={result.decisionMatrix.scoresB}
                    weightedA={result.decisionMatrix.weightedA}
                    weightedB={result.decisionMatrix.weightedB}
                    weights={weights ?? result.decisionMatrix.weights}
                    onWeightChange={handleWeightChange}
                  />
                  <FinalDecisionCard
                    nameA={companyA?.name ?? "A"} nameB={companyB?.name ?? "B"}
                    logoA={companyA?.logo_url ?? ""} logoB={companyB?.logo_url ?? ""}
                    decision={result.finalDecision}
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
