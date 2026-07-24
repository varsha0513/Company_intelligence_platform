import { motion } from "framer-motion";
import { CheckCircle2, AlertTriangle, XCircle, AlertOctagon } from "lucide-react";
import type { SkillMatchResult } from "@/lib/resumeAnalysis";

interface Props {
  matches: SkillMatchResult[];
}

const statusConfig = {
  Matched: { icon: CheckCircle2, color: "text-emerald-400", bar: "bg-emerald-400" },
  Weak: { icon: AlertTriangle, color: "text-amber-400", bar: "bg-amber-400" },
  Missing: { icon: XCircle, color: "text-red-400", bar: "bg-red-400" },
  "Critical Missing": { icon: AlertOctagon, color: "text-red-500", bar: "bg-red-500" },
};

export function SkillMatch({ matches }: Props) {
  if (matches.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-5 text-center">
        <p className="text-xs text-muted-foreground">No skill data available for comparison</p>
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
        Skill Match — Company Requirements
      </p>
      <div className="space-y-3">
        {matches.map((match, i) => {
          const config = statusConfig[match.status];
          const Icon = config.icon;
          return (
            <motion.div
              key={match.skill}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05, duration: 0.25 }}
              className="rounded-lg border border-border bg-secondary/30 p-3"
            >
              <div className="flex items-center gap-2 mb-1.5">
                <Icon className={`h-4 w-4 ${config.color}`} />
                <span className="text-sm font-medium text-foreground flex-1">{match.skill}</span>
                <span className={`text-xs font-semibold tabular-nums ${config.color}`}>
                  {match.matchPercent}%
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-secondary overflow-hidden">
                <motion.div
                  className={`h-full rounded-full ${config.bar}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${match.matchPercent}%` }}
                  transition={{ duration: 0.7, ease: "easeOut", delay: i * 0.05 + 0.2 }}
                />
              </div>
              <p className={`text-[10px] mt-1 ${config.color}`}>{match.status}</p>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
