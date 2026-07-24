import { useCallback, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Upload, User, Award, TrendingUp, ExternalLink, RefreshCw } from "lucide-react";
import { useProfile } from "@/context/ProfileContext";
import type { DashboardSkill } from "@/lib/companyData";

export function ProfileCard() {
  const navigate = useNavigate();
  const { profile, hasProfile, setProfile } = useProfile();
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setUploading(true);
      try {
        // Dynamically import to keep initial bundle slim
        const { analyzeResume } = await import("@/lib/resumeAnalysis");
        const { readStoredCompany } = await import("@/context/CompanyContext");
        const { getRolesForCompany } = await import("@/data/companyRoles");

        const stored = readStoredCompany();
        const companyName = stored?.companyName ?? "General";
        const roles = stored ? getRolesForCompany(stored.companyId) : [];

        const result = await analyzeResume({
          file,
          companyName,
          companySkills: [] as DashboardSkill[],
          roles,
        });
        setProfile(result, file.name);
      } catch (err) {
        console.error("Profile upload failed", err);
      } finally {
        setUploading(false);
      }
    },
    [setProfile],
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  const handleBrowse = useCallback(() => {
    inputRef.current?.click();
  }, []);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) handleFile(file);
    },
    [handleFile],
  );

  // Empty state — show upload invitation
  if (!profile || !hasProfile) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-2 mb-4"
      >
        <div
          onDrop={handleDrop}
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onClick={handleBrowse}
          className={`relative cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition-all ${
            dragOver
              ? "border-primary bg-primary/5"
              : "border-border bg-card hover:border-primary/30 hover:bg-secondary/30"
          }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,.docx"
            onChange={handleInputChange}
            className="hidden"
          />
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <User className="h-6 w-6 text-primary" />
            </div>
            <p className="font-heading text-sm font-semibold text-foreground">
              Create Your AI Placement Profile
            </p>
            <p className="max-w-md text-xs text-muted-foreground">
              Upload your resume once to unlock personalized company matching, skill gap analysis, and
              interview readiness across every feature.
            </p>
            <span className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity">
              {uploading ? (
                <>
                  <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5" />
                  Upload Resume
                </>
              )}
            </span>
          </div>
        </div>
      </motion.div>
    );
  }

  // Profile summary
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 -mt-2 mb-4"
    >
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start gap-4 p-5">
          {/* Avatar */}
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary/10">
            <User className="h-7 w-7 text-primary" />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3">
              <h3 className="font-heading text-base font-semibold text-foreground truncate">
                {profile.fullName}
              </h3>
              <span className="inline-flex items-center gap-1 rounded-md border border-primary/20 bg-primary/5 px-2 py-0.5 text-[11px] font-semibold text-primary self-start">
                <Award className="h-3 w-3" />
                {profile.overallScore}/100
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              {profile.email && <span>{profile.email}</span>}
              {profile.skills.length > 0 && <span>{profile.skills.length} skills detected</span>}
              <span className="inline-flex items-center gap-1">
                <TrendingUp className="h-3 w-3" />
                {profile.placementReadinessLevel}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
            <button
              onClick={() => navigate({ to: "/profile" })}
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Profile
            </button>
            <button
              onClick={handleBrowse}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3.5 py-2 text-xs font-semibold text-muted-foreground hover:text-foreground transition-colors"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Update
            </button>
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.docx"
              onChange={handleInputChange}
              className="hidden"
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
