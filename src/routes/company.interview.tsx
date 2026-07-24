import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Briefcase, RefreshCw } from "lucide-react";
import { useCompany } from "@/context/CompanyContext";
import { useCompanyProfile, useCompanySkills } from "@/lib/companyApi";
import { CompanyLogo } from "@/components/CompanyLogo";
import { getInterviewJourney } from "@/data/interviewJourney";
import { inferFailureCategories } from "@/lib/failureAnalysis";
import { InterviewSummary } from "@/components/interview/InterviewSummary";
import { InterviewTimeline } from "@/components/interview/InterviewTimeline";
import { InterviewChecklist } from "@/components/interview/InterviewChecklist";
import { ReadinessDashboard } from "@/components/interview/ReadinessDashboard";
import { SkillMapping } from "@/components/interview/SkillMapping";
import { FailureMapping } from "@/components/interview/FailureMapping";
import { PersonalizedSuggestions } from "@/components/interview/PersonalizedSuggestions";
import { FinalPrediction } from "@/components/interview/FinalPrediction";

export const Route = createFileRoute("/company/interview")({
  component: InterviewPage,
});

interface SelectedRole {
  roleId: number;
  roleName: string;
  companyId: number;
}

function readSelectedRole(): SelectedRole | null {
  try {
    const raw = localStorage.getItem("selected-role");
    return raw ? (JSON.parse(raw) as SelectedRole) : null;
  } catch {
    return null;
  }
}

function InterviewPage() {
  const navigate = useNavigate();
  const { selected } = useCompany();
  const [role, setRole] = useState<SelectedRole | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const r = readSelectedRole();
    setRole(r);
    setHydrated(true);
    if (!r) {
      navigate({ to: "/company/roles" });
    }
  }, [navigate]);

  const { data: profileData, isLoading: profileLoading, isError, error, refetch } =
    useCompanyProfile(selected?.companyId ?? null);
  const { data: skillsData, isLoading: skillsLoading } =
    useCompanySkills(selected?.companyId ?? null);

  const profile = profileData?.profile as unknown as Record<string, unknown> | undefined;

  const journey = useMemo(() => {
    if (!selected || !role) return undefined;
    return getInterviewJourney(selected.companyId, role.roleName);
  }, [selected, role]);

  const failureCategories = useMemo(
    () => (profile ? inferFailureCategories(profile) : []),
    [profile],
  );
  const topFailureReasons = useMemo(
    () =>
      failureCategories
        .slice(0, 6)
        .map((c) => `${c.title} (${c.score}%)`),
    [failureCategories],
  );

  const suggestions = useMemo(() => {
    const s: string[] = [];
    if (journey) {
      journey.failureReasons.slice(0, 3).forEach((r) => {
        s.push(`Focus on: ${r.toLowerCase()}`);
      });
    }
    if (failureCategories.length > 0) {
      failureCategories.slice(0, 3).forEach((c) => {
        if (!s.some((x) => x.toLowerCase().includes(c.title.toLowerCase()))) {
          s.push(`Improve ${c.title.toLowerCase()} — currently at ${c.score}% risk`);
        }
      });
    }
    s.push("Complete the preparation checklist above");
    s.push("Practice mock interviews with peers");
    return s.slice(0, 6);
  }, [journey, failureCategories]);

  const criticalSkills = useMemo(() => {
    if (!skillsData) return [];
    return skillsData.skills.slice(0, 6).map((s) => ({
      name: s.name,
      importance: `${s.score}/10`,
      difficulty: s.bloom === "CR" || s.bloom === "EV" ? "Advanced" : s.bloom === "AP" ? "Intermediate" : "Beginner",
      criticality: s.criticality,
    }));
  }, [skillsData]);

  const readinessScore = journey
    ? Math.round(
        journey.readinessFactors.reduce((sum, f) => sum + f.score, 0) /
          journey.readinessFactors.length,
      )
    : 0;

  const isLoading = !hydrated || profileLoading;
  const missingRole = hydrated && !role;
  const missingJourney = hydrated && role && !journey;

  if (missingRole) {
    return null;
  }

  if (isLoading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-12 w-12 rounded-lg bg-secondary/40 animate-pulse" />
          <div className="space-y-2">
            <div className="h-6 w-48 rounded bg-secondary/40 animate-pulse" />
            <div className="h-3 w-32 rounded bg-secondary/40 animate-pulse" />
          </div>
        </div>
        <div className="h-32 rounded-xl bg-secondary/40 animate-pulse mb-6" />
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

  if (missingJourney) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <button
          onClick={() => navigate({ to: "/company/roles" })}
          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Roles
        </button>
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <Briefcase className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
          <p className="text-sm font-medium text-foreground">Interview journey not available</p>
          <p className="text-xs text-muted-foreground mt-1">
            The interview journey for {role?.roleName} at {selected?.companyName} is being prepared.
          </p>
        </div>
      </div>
    );
  }

  const companyName = selected?.companyName ?? profile?.name ?? "Company";
  const logoUrl = selected?.logoUrl ?? (profile as Record<string, string> | undefined)?.logo_url ?? "";

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <button
        onClick={() => navigate({ to: "/company/roles" })}
        className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors mb-4"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Roles
      </button>

      <div className="flex items-center gap-4 mb-6">
        <CompanyLogo name={String(companyName)} fallbackUrl={logoUrl} size={44} />
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-heading text-xl font-semibold text-foreground">
              {String(companyName)}
            </h1>
            <span className="rounded-md border border-primary/30 bg-primary/5 px-2 py-0.5 text-[11px] font-semibold text-primary">
              {role!.roleName}
            </span>
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">Interview Journey</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">
            Complete recruitment process for this role. Know what to expect in every round.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        <InterviewSummary summary={journey!.summary} />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <InterviewTimeline stages={journey!.stages} />
          </div>
          <div className="space-y-6">
            <ReadinessDashboard
              readinessScore={readinessScore}
              factors={journey!.readinessFactors}
            />
            <InterviewChecklist items={journey!.preparationChecklist} />
            <FailureMapping reasons={journey!.failureReasons} />
            <SkillMapping skills={criticalSkills} loading={skillsLoading} />
            <PersonalizedSuggestions suggestions={suggestions} />
            <FinalPrediction
              interviewConfidence={journey!.finalPrediction.interviewConfidence}
              estimatedSuccessProbability={journey!.finalPrediction.estimatedSuccessProbability}
              preparationRemaining={journey!.finalPrediction.preparationRemaining}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
