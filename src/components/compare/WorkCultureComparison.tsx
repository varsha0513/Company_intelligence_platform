import { motion } from "framer-motion";
import type { WorkCultureComparison as WorkCultureType } from "@/lib/companyComparator";

interface Props {
  nameA: string;
  nameB: string;
  culture: WorkCultureType;
}

export function WorkCultureComparison({ nameA, nameB, culture }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-4">
        Work Culture Comparison
      </p>
      <div className="space-y-4">
        {culture.rows.map((row, i) => (
          <motion.div
            key={row.label}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05, duration: 0.2 }}
          >
            <p className="text-[11px] font-medium text-foreground mb-2">{row.label}</p>
            <div className="grid grid-cols-[1fr_auto_1fr] gap-3 items-center">
              {/* Company A */}
              <div className="relative">
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-primary"
                    initial={{ width: 0 }}
                    animate={{ width: `${(row.scoreA / 10) * 100}%` }}
                    transition={{ duration: 0.5, delay: i * 0.05 }}
                  />
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{row.noteA}</p>
              </div>
              {/* Score badges */}
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-xs font-bold text-primary tabular-nums">{Math.round(row.scoreA * 10)}%</span>
                <span className="text-[9px] text-muted-foreground">vs</span>
                <span className="text-xs font-bold text-blue-400 tabular-nums">{Math.round(row.scoreB * 10)}%</span>
              </div>
              {/* Company B */}
              <div className="relative">
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-blue-400"
                    initial={{ width: 0 }}
                    animate={{ width: `${(row.scoreB / 10) * 100}%` }}
                    transition={{ duration: 0.5, delay: i * 0.05 + 0.1 }}
                  />
                </div>
                <p className="text-[10px] text-muted-foreground mt-0.5 truncate">{row.noteB}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
