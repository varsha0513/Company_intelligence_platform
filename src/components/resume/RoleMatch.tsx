import { motion } from "framer-motion";
import { Star, Briefcase } from "lucide-react";
import type { RoleMatchResult } from "@/lib/resumeAnalysis";

interface Props {
  matches: RoleMatchResult[];
}

export function RoleMatch({ matches }: Props) {
  if (matches.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-5 text-center">
        <p className="text-xs text-muted-foreground">No role match data available</p>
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
        Role Match — Recommended Roles
      </p>
      <div className="space-y-4">
        {matches.map((match, i) => {
          const overallColor =
            match.overallMatch >= 80 ? "text-emerald-400" :
            match.overallMatch >= 60 ? "text-blue-400" :
            match.overallMatch >= 40 ? "text-amber-400" :
            "text-gray-400";

          const overallBarColor =
            match.overallMatch >= 80 ? "bg-emerald-400" :
            match.overallMatch >= 60 ? "bg-blue-400" :
            match.overallMatch >= 40 ? "bg-amber-400" :
            "bg-gray-400";

          return (
            <motion.div
              key={match.roleName}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08, duration: 0.3 }}
              className="rounded-xl border border-border bg-secondary/30 p-4"
            >
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center gap-2 min-w-0">
                  <Briefcase className="h-4 w-4 text-primary shrink-0" />
                  <div>
                    <h3 className="text-sm font-semibold text-foreground truncate">{match.roleName}</h3>
                    <span className="text-[10px] text-muted-foreground">{match.category}</span>
                  </div>
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`h-3 w-3 ${s <= match.difficulty ? "text-primary fill-primary" : "text-muted-foreground/30"}`}
                    />
                  ))}
                </div>
              </div>

              <div className="h-2 w-full rounded-full bg-secondary overflow-hidden mb-3">
                <motion.div
                  className={`h-full rounded-full ${overallBarColor}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${match.overallMatch}%` }}
                  transition={{ duration: 0.7, ease: "easeOut", delay: i * 0.08 + 0.2 }}
                />
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className={`text-lg font-bold tabular-nums ${overallColor}`}>{match.resumeMatch}%</p>
                  <p className="text-[9px] text-muted-foreground">Resume Match</p>
                </div>
                <div>
                  <p className={`text-lg font-bold tabular-nums ${overallColor}`}>{match.skillsMatch}%</p>
                  <p className="text-[9px] text-muted-foreground">Skills Match</p>
                </div>
                <div>
                  <p className={`text-lg font-bold tabular-nums ${overallColor}`}>{match.experienceMatch}%</p>
                  <p className="text-[9px] text-muted-foreground">Experience Match</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
