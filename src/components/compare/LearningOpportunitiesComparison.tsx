import { motion } from "framer-motion";
import { GraduationCap, Award } from "lucide-react";
import type { LearningOpportunitiesComparison as LearningType } from "@/lib/companyComparator";

interface Props {
  nameA: string;
  nameB: string;
  learning: LearningType;
}

export function LearningOpportunitiesComparison({ nameA, nameB, learning }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <GraduationCap className="h-4 w-4 text-primary" />
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Learning Opportunities
        </p>
      </div>
      <div className="space-y-3">
        {learning.rows.map((row, i) => (
          <motion.div
            key={row.label}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.2 }}
            className="rounded-lg border border-border bg-secondary/30 p-3"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-medium text-foreground">{row.label}</span>
              {row.winner !== "tie" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 px-2 py-0.5 text-[9px] font-semibold text-emerald-400">
                  <Award className="h-2.5 w-2.5" /> {row.winner === "A" ? nameA : nameB}
                </span>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <span className="text-[10px] text-foreground">{row.valueA}</span>
              <span className="text-[10px] text-foreground">{row.valueB}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
