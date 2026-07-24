import { useCallback, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { User, Award, TrendingUp, Code, ExternalLink, RefreshCw, FileText, History } from "lucide-react";
import { useProfile } from "@/context/ProfileContext";

interface Props {
  onAction: () => void;
}

export function ProfileDropdown({ onAction }: Props) {
  const navigate = useNavigate();
  const { profile, hasProfile, setProfile } = useProfile();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleUpload = useCallback(
    async (file: File) => {
      setUploading(true);
      try {
        const { analyzeResume } = await import("@/lib/resumeAnalysis");
        const { readStoredCompany } = await import("@/context/CompanyContext");
        const { getRolesForCompany } = await import("@/data/companyRoles");
        const stored = readStoredCompany();
        const companyName = stored?.companyName ?? "General";
        const roles = stored ? getRolesForCompany(stored.companyId) : [];
        const result = await analyzeResume({ file, companyName, companySkills: [], roles });
        setProfile(result, file.name);
        onAction();
      } catch (err) {
        console.error("Upload failed", err);
      } finally {
        setUploading(false);
      }
    },
    [onAction, setProfile],
  );

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleUpload(file);
    },
    [handleUpload],
  );

  const goTo = useCallback(
    (path: string) => {
      onAction();
      navigate({ to: path as any });
    },
    [navigate, onAction],
  );

  if (!hasProfile || !profile) {
    return (
      <motion.div
        initial={{ opacity: 0, y: -8, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="rounded-xl border border-border bg-card shadow-xl overflow-hidden"
      >
        <div className="p-5 text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <User className="h-6 w-6 text-primary" />
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">No AI Career Profile Found</p>
            <p className="text-[11px] text-muted-foreground mt-1">
              Upload your resume to unlock personalized insights.
            </p>
          </div>
          <button
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
          >
            {uploading ? (
              <><div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" /> Uploading...</>
            ) : (
              <><RefreshCw className="h-3.5 w-3.5" /> Upload Resume</>
            )}
          </button>
          <input ref={inputRef} type="file" accept=".pdf,.docx" onChange={handleFileChange} className="hidden" />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -8, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="rounded-xl border border-border bg-card shadow-xl overflow-hidden"
    >
      {/* Header */}
      <div className="border-b border-border px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">
            {profile.fullName.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-foreground truncate">{profile.fullName}</p>
            <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-0.5">
                <Award className="h-3 w-3" />
                {profile.overallScore}/100
              </span>
              <span className="inline-flex items-center gap-0.5">
                <TrendingUp className="h-3 w-3" />
                {profile.placementReadinessLevel}
              </span>
            </div>
          </div>
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {profile.skills.slice(0, 4).map((s) => (
            <span key={s} className="rounded-md bg-primary/8 px-1.5 py-0.5 text-[10px] font-medium text-primary">
              {s}
            </span>
          ))}
          {profile.skills.length > 4 && (
            <span className="rounded-md bg-secondary/60 px-1.5 py-0.5 text-[10px] text-muted-foreground">
              +{profile.skills.length - 4}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="p-2 space-y-0.5">
        <button
          onClick={() => goTo("/profile")}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
        >
          <ExternalLink className="h-4 w-4 text-primary" />
          View AI Career Twin
        </button>

        <button
          onClick={() => inputRef.current?.click()}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
        >
          <RefreshCw className="h-4 w-4 text-muted-foreground" />
          Update Resume
        </button>
        <input ref={inputRef} type="file" accept=".pdf,.docx" onChange={handleFileChange} className="hidden" />

        <button
          onClick={() => goTo("/company/resume")}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
        >
          <FileText className="h-4 w-4 text-muted-foreground" />
          Resume Analysis
        </button>

        <button
          onClick={() => goTo("/profile")}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-foreground hover:bg-secondary transition-colors"
        >
          <History className="h-4 w-4 text-muted-foreground" />
          Resume Match History
        </button>
      </div>
    </motion.div>
  );
}
