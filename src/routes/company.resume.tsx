import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, useCallback, useMemo } from "react";
import { FileText, RefreshCw, ScrollText } from "lucide-react";
import { useCompany, readStoredCompany } from "@/context/CompanyContext";
import { useCompanyProfile, useCompanySkills } from "@/lib/companyApi";
import { getRolesForCompany } from "@/data/companyRoles";
import { CompanyLogo } from "@/components/CompanyLogo";
import { analyzeResume, type AnalysisResult, loadChecklist, saveChecklist, type ChecklistItem } from "@/lib/resumeAnalysis";
import { useProfile } from "@/context/ProfileContext";
import { ResumeUpload } from "@/components/resume/ResumeUpload";
import { ResumeScore } from "@/components/resume/ResumeScore";
import { ATSCompatibility } from "@/components/resume/ATSCompatibility";
import { PlacementReadiness } from "@/components/resume/PlacementReadiness";
import { CompanyMatch } from "@/components/resume/CompanyMatch";
import { SectionAnalysis } from "@/components/resume/SectionAnalysis";
import { QualityAnalysis } from "@/components/resume/QualityAnalysis";
import { SkillMatch } from "@/components/resume/SkillMatch";
import { RoleMatch } from "@/components/resume/RoleMatch";
import { ProjectAnalysis } from "@/components/resume/ProjectAnalysis";
import { GapAnalysis } from "@/components/resume/GapAnalysis";
import { CompanySuggestions } from "@/components/resume/CompanySuggestions";
import { KeywordOptimizer } from "@/components/resume/KeywordOptimizer";
import { ImprovementChecklist } from "@/components/resume/ImprovementChecklist";
import { InterviewReadiness } from "@/components/resume/InterviewReadiness";
import { SuccessPrediction } from "@/components/resume/SuccessPrediction";
import { RecruiterView } from "@/components/resume/RecruiterView";
import { AIFeedback } from "@/components/resume/AIFeedback";
import { CompanyComparison } from "@/components/resume/CompanyComparison";
import { FinalReport } from "@/components/resume/FinalReport";

export const Route = createFileRoute("/company/resume")({
  component: ResumeAnalysisPage,
});

function ResumeAnalysisPage() {
  const navigate = useNavigate();
  const { selected, setSelected } = useCompany();
  const { hasProfile, analysisResult: globalResult, setProfile: setGlobalProfile } = useProfile();
  const [hydrated, setHydrated] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(globalResult ?? null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checklistItems, setChecklistItems] = useState<ChecklistItem[]>(globalResult?.checklist ?? []);
  const [activeTab, setActiveTab] = useState<string>("overview");

  const companyId = selected?.companyId ?? null;
  const { data: profileData, isLoading: profileLoading, isError, error: profileError, refetch } =
    useCompanyProfile(companyId);
  const { data: skillsData, isLoading: skillsLoading } = useCompanySkills(companyId);

  const profile = profileData?.profile as unknown as Record<string, unknown> | undefined;
  const companyName = selected?.companyName ?? (profile as Record<string, string> | undefined)?.name ?? "Company";
  const logoUrl = selected?.logoUrl ?? (profile as Record<string, string> | undefined)?.logo_url ?? "";

  const skills = skillsData?.skills ?? [];
  const roles = useMemo(() => (selected ? getRolesForCompany(selected.companyId) : []), [selected]);

  useEffect(() => {
    if (!selected) {
      const stored = readStoredCompany();
      if (stored) setSelected(stored);
      else navigate({ to: "/" });
    }
    setHydrated(true);
  }, [selected, setSelected, navigate]);

  const handleUpload = useCallback(async (file: File) => {
    setAnalyzing(true);
    setError(null);
    try {
      const res = await analyzeResume({
        file,
        companyName,
        companySkills: skills,
        roles,
      });
      setResult(res);
      setChecklistItems(res.checklist);
      setGlobalProfile(res, file.name);
      setActiveTab("overview");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Analysis failed");
    } finally {
      setAnalyzing(false);
    }
  }, [companyName, skills, roles]);

  const handleChecklistChange = useCallback((items: ChecklistItem[]) => {
    setChecklistItems(items);
    saveChecklist(items);
  }, []);

  const handleReset = useCallback(() => {
    setResult(null);
    setError(null);
    setAnalyzing(false);
  }, []);

  if (!hydrated || profileLoading || skillsLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-12 w-12 rounded-lg bg-secondary/40 animate-pulse" />
          <div className="space-y-2">
            <div className="h-6 w-48 rounded bg-secondary/40 animate-pulse" />
            <div className="h-3 w-72 rounded bg-secondary/40 animate-pulse" />
          </div>
        </div>
        <div className="h-64 rounded-xl bg-secondary/40 animate-pulse" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="rounded-xl border border-border bg-card p-10 text-center">
          <p className="text-sm text-red-600 font-medium">Failed to load company data</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {profileError instanceof Error ? profileError.message : "Unknown error"}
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

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "skills", label: "Skill Match" },
    { id: "roles", label: "Role Match" },
    { id: "quality", label: "Quality" },
    { id: "projects", label: "Projects" },
    { id: "gaps", label: "Gap Analysis" },
    { id: "keywords", label: "Keywords" },
    { id: "checklist", label: "Checklist" },
    { id: "interview", label: "Interview" },
    { id: "report", label: "Final Report" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="flex items-center gap-4 mb-6">
        <CompanyLogo name={String(companyName)} fallbackUrl={logoUrl} size={44} />
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-xl font-semibold text-foreground">
              {String(companyName)}
            </h1>
            {result && (
              <span className="rounded-md border border-primary/30 bg-primary/5 px-2 py-0.5 text-[11px] font-semibold text-primary">
                {result.finalReport.overallScore}/100
              </span>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">Resume Analysis & Placement Readiness</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">
            Upload your resume for an AI-powered placement readiness report tailored to {String(companyName)}.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 mb-6">
          <p className="text-sm font-medium text-red-400">{error}</p>
          <button
            onClick={handleReset}
            className="mt-2 text-xs text-muted-foreground hover:text-foreground underline"
          >
            Try again
          </button>
        </div>
      )}

      {analyzing && (
        <div className="rounded-xl border border-border bg-card p-12 text-center mb-6">
          <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-sm font-medium text-foreground">Analyzing your resume...</p>
          <p className="text-xs text-muted-foreground mt-1">
            Extracting sections, matching skills, evaluating quality
          </p>
        </div>
      )}

      {!result && !analyzing && !error && (
        <ResumeUpload onUpload={handleUpload} />
      )}

      {result && !analyzing && (
        <div>
          {/* Navigation tabs */}
          <div className="flex flex-wrap gap-1.5 mb-6 pb-2 overflow-x-auto">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary/60 text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
            <button
              onClick={handleReset}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap ml-auto"
            >
              <FileText className="h-3.5 w-3.5 inline mr-1" />
              New Resume
            </button>
          </div>

          {/* Tab content */}
          {activeTab === "overview" && (
            <div className="space-y-6">
              {/* Top-level summary cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <ResumeScore
                  score={result.finalReport.overallScore}
                  fileName={result.parsed.meta.fileName}
                  uploadTime={result.parsed.meta.uploadedAt}
                  pages={result.parsed.meta.pages}
                  wordCount={result.parsed.meta.wordCount}
                  overview={result.parsed.meta.overview}
                />
                <ATSCompatibility ats={result.ats} />
                <PlacementReadiness readiness={result.placementReadiness} />
              </div>

              {/* Company matches */}
              <CompanyMatch matches={result.companyMatches} />

              {/* Recruiter view */}
              <RecruiterView view={result.recruiterView} />

              {/* Quick overview cards */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <SectionAnalysis sections={result.finalReport.sections} />
                <div className="space-y-6">
                  <SuccessPrediction prediction={result.successPrediction} />
                  <InterviewReadiness readiness={result.interviewReadiness} />
                </div>
              </div>

              <CompanySuggestions suggestions={result.companySuggestions} companyName={companyName as string} />
            </div>
          )}

          {activeTab === "skills" && (
            <div className="space-y-6">
              <SkillMatch matches={result.skillMatches} />
            </div>
          )}

          {activeTab === "roles" && (
            <div className="space-y-6">
              <RoleMatch matches={result.roleMatches} />
            </div>
          )}

          {activeTab === "quality" && (
            <div className="space-y-6">
              <QualityAnalysis metrics={result.qualityMetrics} />
            </div>
          )}

          {activeTab === "projects" && (
            <div className="space-y-6">
              <ProjectAnalysis projects={result.parsed.projects} />
            </div>
          )}

          {activeTab === "gaps" && (
            <div className="space-y-6">
              <GapAnalysis gaps={result.gapAnalysis} />
            </div>
          )}

          {activeTab === "keywords" && (
            <div className="space-y-6">
              <KeywordOptimizer analysis={result.keywordAnalysis} />
            </div>
          )}

          {activeTab === "checklist" && (
            <div className="space-y-6">
              <ImprovementChecklist items={checklistItems} onChange={handleChecklistChange} />
            </div>
          )}

          {activeTab === "interview" && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <InterviewReadiness readiness={result.interviewReadiness} expanded />
                <SuccessPrediction prediction={result.successPrediction} expanded />
              </div>
              <AIFeedback feedback={result.aiFeedback} />
            </div>
          )}

          {activeTab === "report" && (
            <div className="space-y-6">
              <FinalReport report={result.finalReport} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
