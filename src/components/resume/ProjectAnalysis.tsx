import { motion } from "framer-motion";
import { Code2, TrendingUp, Layers, Lightbulb, UserCheck } from "lucide-react";
import type { ResumeProject } from "@/lib/resumeAnalysis";

interface Props {
  projects: ResumeProject[];
}

const levelColor: Record<string, string> = {
  Toy: "bg-red-400/10 text-red-400 border-red-400/20",
  Academic: "bg-blue-400/10 text-blue-400 border-blue-400/20",
  "Industry-level": "bg-emerald-400/10 text-emerald-400 border-emerald-400/20",
};

export function ProjectAnalysis({ projects }: Props) {
  if (projects.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-5 text-center">
        <p className="text-xs text-muted-foreground">No projects found in resume</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-4">
        Project Analysis
      </p>
      <div className="space-y-4">
        {projects.map((project, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.25 }}
            className="rounded-xl border border-border bg-secondary/30 p-4"
          >
            <div className="flex items-start justify-between gap-3 mb-3">
              <h3 className="text-sm font-semibold text-foreground flex-1 truncate">
                {project.name}
              </h3>
              <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[9px] font-semibold ${levelColor[project.level]}`}>
                {project.level}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
              <div>
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground mb-1">
                  <Code2 className="h-3 w-3" /> Tech Depth
                </div>
                <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-blue-400"
                    initial={{ width: 0 }}
                    animate={{ width: `${project.technicalDepth}%` }}
                    transition={{ duration: 0.5, delay: i * 0.08 }}
                  />
                </div>
                <p className="text-[10px] font-semibold text-foreground tabular-nums mt-0.5">
                  {project.technicalDepth}%
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground mb-1">
                  <TrendingUp className="h-3 w-3" /> Impact
                </div>
                <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-emerald-400"
                    initial={{ width: 0 }}
                    animate={{ width: `${project.businessImpact}%` }}
                    transition={{ duration: 0.5, delay: i * 0.08 + 0.1 }}
                  />
                </div>
                <p className="text-[10px] font-semibold text-foreground tabular-nums mt-0.5">
                  {project.businessImpact}%
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground mb-1">
                  <Layers className="h-3 w-3" /> Complexity
                </div>
                <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-purple-400"
                    initial={{ width: 0 }}
                    animate={{ width: `${project.complexity}%` }}
                    transition={{ duration: 0.5, delay: i * 0.08 + 0.2 }}
                  />
                </div>
                <p className="text-[10px] font-semibold text-foreground tabular-nums mt-0.5">
                  {project.complexity}%
                </p>
              </div>
              <div>
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground mb-1">
                  <UserCheck className="h-3 w-3" /> Recruiter Impression
                </div>
                <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-amber-400"
                    initial={{ width: 0 }}
                    animate={{ width: `${project.recruiterImpression}%` }}
                    transition={{ duration: 0.5, delay: i * 0.08 + 0.3 }}
                  />
                </div>
                <p className="text-[10px] font-semibold text-foreground tabular-nums mt-0.5">
                  {project.recruiterImpression}%
                </p>
              </div>
            </div>

            {project.technologies.length > 0 && (
              <div className="flex flex-wrap gap-1 mb-2">
                {project.technologies.map((t) => (
                  <span key={t} className="rounded-full border border-primary/20 bg-primary/5 px-2 py-0.5 text-[9px] font-medium text-primary">
                    {t}
                  </span>
                ))}
              </div>
            )}

            {project.suggestions.length > 0 && (
              <div className="rounded-lg bg-amber-400/5 border border-amber-400/10 p-2">
                <div className="flex items-center gap-1 mb-1">
                  <Lightbulb className="h-3 w-3 text-amber-400" />
                  <span className="text-[9px] font-semibold text-amber-400">Suggestions</span>
                </div>
                <ul className="list-disc list-inside space-y-0.5">
                  {project.suggestions.map((s, si) => (
                    <li key={si} className="text-[9px] text-muted-foreground">{s}</li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
