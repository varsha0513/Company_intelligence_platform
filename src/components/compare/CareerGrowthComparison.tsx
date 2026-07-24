import { motion } from "framer-motion";
import { TrendingUp, Award } from "lucide-react";
import type { CareerGrowthComparison as CareerGrowthType } from "@/lib/companyComparator";

interface Props {
  nameA: string;
  nameB: string;
  growth: CareerGrowthType;
}

export function CareerGrowthComparison({ nameA, nameB, growth }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="h-4 w-4 text-primary" />
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Career Growth Comparison
        </p>
      </div>
      <div className="space-y-3">
        {growth.rows.map((row, i) => (
          <motion.div
            key={row.label}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06, duration: 0.2 }}
            className="rounded-lg border border-border bg-secondary/30 p-3"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-medium text-foreground">{row.label}</span>
              {row.winner !== "tie" && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 px-2 py-0.5 text-[9px] font-semibold text-emerald-400">
                  <Award className="h-2.5 w-2.5" />
                  {row.winner === "A" ? nameA : nameB}
                </span>
              )}
            </div>
            <div className="grid grid-cols-[1fr_auto_1fr] gap-3 items-center">
              <div className="h-2 rounded-full bg-secondary overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${(row.scoreA / 10) * 100}%` }}
                  transition={{ duration: 0.5, delay: i * 0.06 }}
                />
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <span className="text-xs font-bold text-primary tabular-nums">{Math.round(row.scoreA * 10)}%</span>
                <span className="text-[9px] text-muted-foreground">vs</span>
                <span className="text-xs font-bold text-blue-400 tabular-nums">{Math.round(row.scoreB * 10)}%</span>
              </div>
              <div className="h-2 rounded-full bg-secondary overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-blue-400"
                  initial={{ width: 0 }}
                  animate={{ width: `${(row.scoreB / 10) * 100}%` }}
                  transition={{ duration: 0.5, delay: i * 0.06 + 0.1 }}
                />
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
