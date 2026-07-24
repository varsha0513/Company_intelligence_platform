import { motion } from "framer-motion";
import { Building2, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { useTilt } from "@/hooks/useTilt";
import type { CompanyMatchResult } from "@/lib/resumeAnalysis";

interface Props {
  matches: CompanyMatchResult[];
}

export function CompanyMatch({ matches }: Props) {
  const tilt = useTilt(2, 1.005);

  if (matches.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-5 text-center">
        <p className="text-xs text-muted-foreground">No company match data available</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.25 }}
      className="rounded-xl border border-border bg-card p-5 relative overflow-hidden"
      style={tilt.style}
      {...tilt.handlers}
    >
      <div className="flex items-center gap-2 mb-4">
        <Building2 className="h-4 w-4 text-primary" />
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Company Match
        </p>
      </div>

      <div className="space-y-4">
        {matches.map((match, i) => (
          <motion.div
            key={match.companyName}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1, duration: 0.25 }}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-foreground">{match.companyName} Match</h3>
              <span className={`text-lg font-bold tabular-nums ${
                match.matchScore >= 80 ? "text-emerald-400" :
                match.matchScore >= 60 ? "text-blue-400" :
                match.matchScore >= 40 ? "text-amber-400" :
                "text-red-400"
              }`}>
                {match.matchScore}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-secondary overflow-hidden mb-3">
              <motion.div
                className={`h-full rounded-full ${
                  match.matchScore >= 80 ? "bg-emerald-400" :
                  match.matchScore >= 60 ? "bg-blue-400" :
                  match.matchScore >= 40 ? "bg-amber-400" :
                  "bg-red-400"
                }`}
                initial={{ width: 0 }}
                animate={{ width: `${match.matchScore}%` }}
                transition={{ duration: 0.7, ease: "easeOut", delay: i * 0.1 + 0.2 }}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[11px]">
              <div>
                <p className="flex items-center gap-1 text-emerald-400 mb-1">
                  <CheckCircle2 className="h-3 w-3" /> Matched
                </p>
                <div className="flex flex-wrap gap-1">
                  {match.matchedSkills.map((s) => (
                    <span key={s} className="rounded-full bg-emerald-400/10 text-emerald-400 px-2 py-0.5 text-[10px]">
                      {s}
                    </span>
                  ))}
                  {match.matchedSkills.length === 0 && (
                    <span className="text-muted-foreground">None</span>
                  )}
                </div>
              </div>
              <div>
                <p className="flex items-center gap-1 text-red-400 mb-1">
                  <XCircle className="h-3 w-3" /> Missing
                </p>
                <div className="flex flex-wrap gap-1">
                  {match.missingSkills.map((s) => (
                    <span key={s} className="rounded-full bg-red-400/10 text-red-400 px-2 py-0.5 text-[10px]">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <p className="flex items-center gap-1 text-amber-400 mb-1">
                  <AlertTriangle className="h-3 w-3" /> Weak
                </p>
                <div className="flex flex-wrap gap-1">
                  {match.weakSkills.map((s) => (
                    <span key={s} className="rounded-full bg-amber-400/10 text-amber-400 px-2 py-0.5 text-[10px]">
                      {s}
                    </span>
                  ))}
                  {match.weakSkills.length === 0 && (
                    <span className="text-muted-foreground">None</span>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
