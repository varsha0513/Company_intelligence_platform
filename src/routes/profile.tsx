import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useRef, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import {
  ArrowLeft, User, Mail, Phone, GraduationCap, Briefcase, Award, Code,
  Star, AlertTriangle, Brain, Target, Building2, HeartPulse, Lightbulb,
  TrendingUp, CheckCircle2, RefreshCw, Upload, ExternalLink, FileText,
  BookOpen, Zap, Shield,
} from "lucide-react";
import { useProfile } from "@/context/ProfileContext";
import type { DashboardSkill } from "@/lib/companyData";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const navigate = useNavigate();
  const { profile, analysisResult, hasProfile, setProfile } = useProfile();
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleUpdate = useCallback(
    async (file: File) => {
      setUploading(true);
      try {
        const { analyzeResume } = await import("@/lib/resumeAnalysis");
        const { readStoredCompany } = await import("@/context/CompanyContext");
        const { getRolesForCompany } = await import("@/data/companyRoles");
        const stored = readStoredCompany();
        const companyName = stored?.companyName ?? "General";
        const roles = stored ? getRolesForCompany(stored.companyId) : [];
        const result = await analyzeResume({ file, companyName, companySkills: [] as DashboardSkill[], roles });
        setProfile(result, file.name);
      } catch (err) {
        console.error("Profile update failed", err);
      } finally {
        setUploading(false);
      }
    },
    [setProfile],
  );

  // Empty state
  if (!hasProfile || !profile) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-card">
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 sm:px-6">
            <button onClick={() => navigate({ to: "/" })} className="rounded-lg p-2 hover:bg-secondary">
              <ArrowLeft className="h-4 w-4 text-muted-foreground" />
            </button>
            <h1 className="font-heading text-lg font-semibold text-foreground">AI Placement Profile</h1>
          </div>
        </header>
        <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6 text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <User className="h-8 w-8 text-primary" />
            </div>
            <h2 className="font-heading text-xl font-semibold text-foreground">No Profile Yet</h2>
            <p className="max-w-sm text-sm text-muted-foreground">
              Upload your resume from any company page or the homepage to build your profile.
            </p>
            <button
              onClick={() => navigate({ to: "/" })}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90"
            >
              Go to Homepage
            </button>
          </div>
        </main>
      </div>
    );
  }

  const parsed = profile.parsed;
  const result = analysisResult;
  const a = result?.aiFeedback;
  const strengths = a ? getProfileStrengths(a) : [];
  const weaknesses = a ? getProfileWeaknesses(a) : [];
  const suggestions = a ? getProfileSuggestions(a) : [];
  const learningStyle = "Visual & Hands-on";
  const careerType = result?.roleMatches && result.roleMatches.length > 0
    ? result.roleMatches[0].category
    : "Software Engineering";

  const recommendedRoles = useMemo(() => {
    if (!result?.roleMatches) return [];
    return [...result.roleMatches]
      .sort((a, b) => b.overallMatch - a.overallMatch)
      .slice(0, 5);
  }, [result]);

  const idealCompanies = result?.companySuggestions ?? [];

  const stats = [
    { label: "Overall Score", value: `${profile.overallScore}/100`, icon: Star, color: "text-primary" },
    { label: "ATS Score", value: `${profile.atsScore}/100`, icon: Shield, color: "text-[#38BDF8]" },
    { label: "Readiness", value: profile.placementReadinessLevel, icon: TrendingUp, color: "text-[#34D399]" },
    { label: "Skills", value: `${profile.skills.length}`, icon: Code, color: "text-[#A78BFA]" },
    { label: "Projects", value: `${profile.projectsCount}`, icon: Briefcase, color: "text-[#FBBF24]" },
    { label: "Certifications", value: `${profile.certifications.length}`, icon: Award, color: "text-[#F97316]" },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate({ to: "/" })} className="rounded-lg p-2 hover:bg-secondary">
              <ArrowLeft className="h-4 w-4 text-muted-foreground" />
            </button>
            <h1 className="font-heading text-lg font-semibold text-foreground">AI Placement Profile</h1>
          </div>
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.docx"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUpdate(file);
              }}
              className="hidden"
            />
            <button
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              {uploading ? (
                <><div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" /> Updating...</>
              ) : (
                <><RefreshCw className="h-3.5 w-3.5" /> Update Resume</>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 space-y-6">
        {/* Stats row */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border border-border bg-card p-3 text-center">
              <s.icon className={`h-4 w-4 mx-auto mb-1 ${s.color}`} />
              <p className="text-lg font-bold text-foreground">{s.value}</p>
              <p className="text-[10px] text-muted-foreground">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left — Personal */}
          <div className="space-y-4">
            <SectionCard title="Personal Details" icon={User}>
              <div className="space-y-3">
                <DetailRow icon={User} label="Name" value={profile.fullName} />
                {profile.email && <DetailRow icon={Mail} label="Email" value={profile.email} />}
                {profile.phone && <DetailRow icon={Phone} label="Phone" value={profile.phone} />}
                <DetailRow icon={FileText} label="Resume" value={profile.fileName} />
                <DetailRow icon={BookOpen} label="Learning Style" value={learningStyle} />
                <DetailRow icon={Target} label="Career Type" value={careerType} />
              </div>
            </SectionCard>

            <SectionCard title="Links" icon={ExternalLink}>
              <div className="space-y-2 text-xs">
                {profile.links?.github && (
                  <a href={profile.links.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-primary hover:underline">
                    <ExternalLink className="h-3 w-3" /> GitHub
                  </a>
                )}
                {profile.links?.linkedin && (
                  <a href={profile.links.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-primary hover:underline">
                    <ExternalLink className="h-3 w-3" /> LinkedIn
                  </a>
                )}
                {profile.links?.portfolio && (
                  <a href={profile.links.portfolio} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-primary hover:underline">
                    <ExternalLink className="h-3 w-3" /> Portfolio
                  </a>
                )}
                {!profile.links?.github && !profile.links?.linkedin && !profile.links?.portfolio && (
                  <p className="text-muted-foreground">No links detected</p>
                )}
              </div>
            </SectionCard>

            <SectionCard title="Education" icon={GraduationCap}>
              {profile.education.length > 0 ? (
                <ul className="space-y-1">
                  {profile.education.map((e, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-foreground">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                      {e}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground">Not detected</p>
              )}
            </SectionCard>
          </div>

          {/* Middle — Skills & Roles */}
          <div className="space-y-4">
            <SectionCard title={`Skills (${profile.skills.length})`} icon={Code}>
              {profile.skills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {profile.skills.map((s) => (
                    <span key={s} className="rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                      {s}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">No skills detected</p>
              )}
            </SectionCard>

            <SectionCard title="Strengths" icon={Zap}>
              {strengths.length > 0 ? (
                <ul className="space-y-1.5">
                  {strengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-foreground">
                      <Star className="mt-0.5 h-3 w-3 shrink-0 text-[#34D399]" />
                      {s}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground">Analysis required</p>
              )}
            </SectionCard>

            <SectionCard title="Weak Areas" icon={AlertTriangle}>
              {weaknesses.length > 0 ? (
                <ul className="space-y-1.5">
                  {weaknesses.map((w, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-foreground">
                      <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0 text-[#F97316]" />
                      {w}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground">Analysis required</p>
              )}
            </SectionCard>

            <SectionCard title="Certifications" icon={Award}>
              {profile.certifications.length > 0 ? (
                <ul className="space-y-1">
                  {profile.certifications.map((c, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-foreground">
                      <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-[#34D399]" />
                      {c}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground">Not detected</p>
              )}
            </SectionCard>
          </div>

          {/* Right — Recommendations */}
          <div className="space-y-4">
            <SectionCard title="Recommended Roles" icon={Target}>
              {recommendedRoles.length > 0 ? (
                <div className="space-y-2">
                  {recommendedRoles.map((r, i) => (
                    <div key={i} className="flex items-center justify-between rounded-lg bg-secondary/40 px-3 py-2">
                      <div>
                        <p className="text-xs font-medium text-foreground">{r.roleName}</p>
                        <p className="text-[10px] text-muted-foreground">{r.category}</p>
                      </div>
                      <span className="text-xs font-bold text-primary">{r.overallMatch}%</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">Upload resume from a company page to see role matches</p>
              )}
            </SectionCard>

            <SectionCard title="Ideal Companies" icon={Building2}>
              {idealCompanies.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {idealCompanies.map((c) => (
                    <span key={c} className="rounded-md bg-[#38BDF8]/10 px-2 py-0.5 text-[11px] font-medium text-[#38BDF8]">
                      {c}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">Upload resume from a company page to see suggestions</p>
              )}
            </SectionCard>

            <SectionCard title="AI Improvement Suggestions" icon={Lightbulb}>
              {suggestions.length > 0 ? (
                <ol className="space-y-1.5">
                  {suggestions.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-foreground">
                      <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                        {i + 1}
                      </span>
                      {s}
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="text-xs text-muted-foreground">Upload resume to get personalized suggestions</p>
              )}
            </SectionCard>

            <SectionCard title="Experience" icon={Briefcase}>
              {profile.experience.length > 0 ? (
                <ul className="space-y-1">
                  {profile.experience.map((e, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-foreground">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#FBBF24]" />
                      {e}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground">No experience listed</p>
              )}
            </SectionCard>
          </div>
        </div>
      </main>
    </div>
  );
}

// --- helper sub-components ---

function SectionCard({ title, icon: Icon, children }: { title: string; icon: any; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card overflow-hidden"
    >
      <div className="flex items-center gap-2 border-b border-border px-4 py-3">
        <Icon className="h-4 w-4 text-primary" />
        <h3 className="text-xs font-semibold text-foreground uppercase tracking-wider">{title}</h3>
      </div>
      <div className="p-4">{children}</div>
    </motion.div>
  );
}

function DetailRow({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
      <span className="text-muted-foreground">{label}:</span>
      <span className="text-foreground font-medium truncate">{value}</span>
    </div>
  );
}

// --- analysis helpers ---

function getProfileStrengths(feedback: any): string[] {
  if (Array.isArray(feedback.strengths)) return feedback.strengths;
  return feedback.topStrengths ?? feedback.strengths ?? [];
}

function getProfileWeaknesses(feedback: any): string[] {
  if (Array.isArray(feedback.weaknesses)) return feedback.weaknesses;
  return feedback.topWeaknesses ?? feedback.weaknesses ?? [];
}

function getProfileSuggestions(feedback: any): string[] {
  if (Array.isArray(feedback.suggestions)) return feedback.suggestions;
  if (Array.isArray(feedback.topPriorities)) return feedback.topPriorities;
  return [];
}
