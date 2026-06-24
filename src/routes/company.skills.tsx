import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ChevronDown, ChevronRight, Lock, RefreshCw } from "lucide-react";
import { CompanyLogo } from "@/components/CompanyLogo";
import { useCompany, readStoredCompany } from "@/context/CompanyContext";
import { useCompanySkills } from "@/lib/companyApi";
import type { DashboardSkill } from "@/lib/companyData";

export const Route = createFileRoute("/company/skills")({
  component: SkillIntelligence,
});

const BLOOM_COLORS: Record<DashboardSkill["bloom"], { bg: string; text: string; label: string }> = {
  CU: { bg: "bg-[#60A5FA]/15", text: "text-[#60A5FA]", label: "Understand" },
  AP: { bg: "bg-[#34D399]/15", text: "text-[#34D399]", label: "Apply" },
  AS: { bg: "bg-[#FBBF24]/15", text: "text-[#FBBF24]", label: "Analyze" },
  EV: { bg: "bg-[#F87171]/15", text: "text-[#F87171]", label: "Evaluate" },
  CR: { bg: "bg-[#A78BFA]/15", text: "text-[#A78BFA]", label: "Create" },
};

const BLOOM_BAR: Record<DashboardSkill["bloom"], string> = {
  CU: "bg-[#60A5FA]",
  AP: "bg-[#34D399]",
  AS: "bg-[#FBBF24]",
  EV: "bg-[#F87171]",
  CR: "bg-[#A78BFA]",
};

const CRITICALITY_STYLES: Record<DashboardSkill["criticality"], string> = {
  Critical: "bg-[#F87171]/15 text-[#F87171] border-[#F87171]/25",
  Important: "bg-[#FBBF24]/15 text-[#FBBF24] border-[#FBBF24]/25",
  Baseline: "bg-[#34D399]/15 text-[#34D399] border-[#34D399]/25",
};

function SkillCard({ skill, topics }: { skill: DashboardSkill; topics: string[] }) {
  const [open, setOpen] = useState(false);
  const bloom = BLOOM_COLORS[skill.bloom];

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-start gap-3 p-4 text-left hover:bg-secondary/40"
      >
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-heading text-sm font-semibold text-foreground">{skill.name}</h3>
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ${bloom.bg} ${bloom.text}`}
            >
              {skill.bloom} · {bloom.label}
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${
                CRITICALITY_STYLES[skill.criticality]
              }`}
            >
              {skill.criticality}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <div className="h-1.5 flex-1 rounded-full bg-secondary overflow-hidden">
              <div
                className={`h-full ${BLOOM_BAR[skill.bloom]}`}
                style={{ width: `${(skill.score / 10) * 100}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-foreground tabular-nums">
              {skill.score}/10
            </span>
          </div>
        </div>
        {open ? (
          <ChevronDown className="h-4 w-4 text-muted-foreground mt-1" />
        ) : (
          <ChevronRight className="h-4 w-4 text-muted-foreground mt-1" />
        )}
      </button>

      {open && (
        <div className="border-t border-border bg-background/40">
          <ol className="divide-y divide-border">
            {Array.from({ length: 10 }).map((_, i) => {
              const level = i + 1;
              const locked = level > skill.requiredLevel;
              const topic = topics[i] ?? `Level ${level} topic`;
              return (
                <li
                  key={level}
                  className={`flex items-center gap-3 px-4 py-2.5 text-xs ${
                    locked ? "text-muted-foreground" : "text-foreground"
                  }`}
                >
                  <span
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                      locked
                        ? "bg-secondary text-muted-foreground"
                        : `${BLOOM_BAR[skill.bloom]} text-white`
                    }`}
                  >
                    {level}
                  </span>
                  <span className="flex-1">{topic}</span>
                  {locked && (
                    <span className="inline-flex items-center gap-1 text-[10px] text-muted-foreground">
                      <Lock className="h-3 w-3" /> Beyond scope
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}

function SkillIntelligence() {
  const navigate = useNavigate();
  const { selected, setSelected } = useCompany();
  const [hydrated, setHydrated] = useState(false);

  const companyId = selected?.companyId ?? null;
  const { data, isLoading, isError, error, refetch } = useCompanySkills(companyId);

  useEffect(() => {
    if (!selected) {
      const stored = readStoredCompany();
      if (stored) setSelected(stored);
      else navigate({ to: "/" });
    }
    setHydrated(true);
  }, [selected, setSelected, navigate]);

  if (!hydrated) {
    return (
      <div className="p-6">
        <div className="h-24 rounded-xl bg-secondary/40 animate-pulse" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="p-6">
        <div className="rounded-xl border border-border bg-card p-10 text-center">
          <p className="text-sm text-red-600 font-medium">Failed to load skill intelligence</p>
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
      </div>
    );
  }

  if (isLoading || !data) {
    return (
      <div className="p-6 space-y-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-24 rounded-xl bg-secondary/40 animate-pulse" />
        ))}
      </div>
    );
  }

  const { profile, skills, topics } = data;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
      <div className="flex items-center gap-3">
        <CompanyLogo
          name={String(profile.name)}
          fallbackUrl={String(profile.logo_url ?? "")}
          size={44}
        />
        <h1 className="font-heading text-xl font-semibold text-foreground">
          {String(profile.short_name || profile.name)} Skill Intelligence
        </h1>
      </div>

      {/* Bloom legend */}
      <div className="rounded-xl border border-border bg-card p-4">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">
          Bloom's Taxonomy
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {(Object.keys(BLOOM_COLORS) as Array<DashboardSkill["bloom"]>).map((b) => (
            <div
              key={b}
              className={`rounded-md px-3 py-2 text-center ${BLOOM_COLORS[b].bg}`}
            >
              <div className={`text-xs font-bold ${BLOOM_COLORS[b].text}`}>{b}</div>
              <div className={`text-[10px] ${BLOOM_COLORS[b].text}`}>{BLOOM_COLORS[b].label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Criticality legend */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {(["Critical", "Important", "Baseline"] as const).map((c) => (
          <div
            key={c}
            className={`rounded-xl border p-3 ${CRITICALITY_STYLES[c]}`}
          >
            <div className="text-xs font-semibold">{c}</div>
            <div className="text-[11px] opacity-80">
              {c === "Critical"
                ? "Must-have at high proficiency (>=7)"
                : c === "Important"
                  ? "Strong working knowledge (5-6)"
                  : "Foundational awareness (<5)"}
            </div>
          </div>
        ))}
      </div>

      {/* Skills */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {skills.map((s) => (
          <SkillCard key={s.id} skill={s} topics={topics[s.id] ?? []} />
        ))}
      </div>
    </div>
  );
}
