import { motion } from "framer-motion";
import { BarChart3, AlertTriangle } from "lucide-react";
import type { SkillDifficultyComparison as SkillDiffType } from "@/lib/companyComparator";

interface Props {
  nameA: string;
  nameB: string;
  skills: SkillDiffType;
}

export function SkillDifficultyComparison({ nameA, nameB, skills }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <BarChart3 className="h-4 w-4 text-primary" />
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Skill Difficulty Comparison
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Company A skills */}
        <div className="space-y-3">
          <p className="text-[11px] font-semibold text-primary">{nameA} — Required Skills</p>
          {skills.skillsA.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03, duration: 0.15 }}
              className="flex items-center gap-2"
            >
              <div className="flex-1 flex items-center gap-2">
                <span className="text-[10px] text-foreground min-w-[80px] truncate">{s.name}</span>
                <div className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${s.criticality === "Critical" ? "bg-red-400" : s.criticality === "Important" ? "bg-amber-400" : "bg-blue-400"}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${(s.score / 10) * 100}%` }}
                    transition={{ duration: 0.4, delay: i * 0.03 }}
                  />
                </div>
              </div>
              <span className="text-[9px] font-semibold text-muted-foreground tabular-nums w-6 text-right">{s.score}</span>
            </motion.div>
          ))}
          {skills.skillsA.length === 0 && <p className="text-[10px] text-muted-foreground">No skill data available</p>}
        </div>

        {/* Company B skills */}
        <div className="space-y-3">
          <p className="text-[11px] font-semibold text-blue-400">{nameB} — Required Skills</p>
          {skills.skillsB.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, x: -5 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03, duration: 0.15 }}
              className="flex items-center gap-2"
            >
              <div className="flex-1 flex items-center gap-2">
                <span className="text-[10px] text-foreground min-w-[80px] truncate">{s.name}</span>
                <div className="flex-1 h-1.5 rounded-full bg-secondary overflow-hidden">
                  <motion.div
                    className={`h-full rounded-full ${s.criticality === "Critical" ? "bg-red-400" : s.criticality === "Important" ? "bg-amber-400" : "bg-blue-400"}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${(s.score / 10) * 100}%` }}
                    transition={{ duration: 0.4, delay: i * 0.03 + 0.1 }}
                  />
                </div>
              </div>
              <span className="text-[9px] font-semibold text-muted-foreground tabular-nums w-6 text-right">{s.score}</span>
            </motion.div>
          ))}
          {skills.skillsB.length === 0 && <p className="text-[10px] text-muted-foreground">No skill data available</p>}
        </div>
      </div>

      {/* Critical & Missing */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-4">
        <div className="rounded-lg border border-red-400/20 bg-red-400/5 p-3">
          <p className="text-[10px] font-semibold text-red-400 mb-1">Critical Skills — {nameA}</p>
          <div className="flex flex-wrap gap-1">
            {skills.criticalA.map((s) => (
              <span key={s.id} className="rounded-md bg-red-400/10 text-red-400 px-2 py-0.5 text-[9px]">{s.name}</span>
            ))}
            {skills.criticalA.length === 0 && <span className="text-[9px] text-muted-foreground">None</span>}
          </div>
        </div>
        <div className="rounded-lg border border-red-400/20 bg-red-400/5 p-3">
          <p className="text-[10px] font-semibold text-red-400 mb-1">Critical Skills — {nameB}</p>
          <div className="flex flex-wrap gap-1">
            {skills.criticalB.map((s) => (
              <span key={s.id} className="rounded-md bg-red-400/10 text-red-400 px-2 py-0.5 text-[9px]">{s.name}</span>
            ))}
            {skills.criticalB.length === 0 && <span className="text-[9px] text-muted-foreground">None</span>}
          </div>
        </div>
      </div>

      {skills.missingA.length > 0 || skills.missingB.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-3">
          <div className="rounded-lg border border-amber-400/20 bg-amber-400/5 p-3">
            <div className="flex items-center gap-1 mb-1">
              <AlertTriangle className="h-3 w-3 text-amber-400" />
              <p className="text-[10px] font-semibold text-amber-400">Missing in {nameA}</p>
            </div>
            <div className="flex flex-wrap gap-1">
              {skills.missingA.slice(0, 8).map((s) => (
                <span key={s} className="rounded-md bg-amber-400/10 text-amber-400 px-2 py-0.5 text-[9px]">{s}</span>
              ))}
            </div>
          </div>
          <div className="rounded-lg border border-amber-400/20 bg-amber-400/5 p-3">
            <div className="flex items-center gap-1 mb-1">
              <AlertTriangle className="h-3 w-3 text-amber-400" />
              <p className="text-[10px] font-semibold text-amber-400">Missing in {nameB}</p>
            </div>
            <div className="flex flex-wrap gap-1">
              {skills.missingB.slice(0, 8).map((s) => (
                <span key={s} className="rounded-md bg-amber-400/10 text-amber-400 px-2 py-0.5 text-[9px]">{s}</span>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </motion.div>
  );
}
