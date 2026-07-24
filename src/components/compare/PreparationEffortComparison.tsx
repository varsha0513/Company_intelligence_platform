import { motion } from "framer-motion";
import { Calendar } from "lucide-react";
import type { PreparationEffortComparison as PrepEffortType } from "@/lib/companyComparator";

interface Props {
  nameA: string;
  nameB: string;
  effort: PrepEffortType;
}

export function PreparationEffortComparison({ nameA, nameB, effort }: Props) {
  const maxWeeks = Math.max(effort.weeksA, effort.weeksB, 1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="h-4 w-4 text-primary" />
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Preparation Effort
        </p>
      </div>

      <div className="space-y-4">
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-primary">{nameA}</span>
            <span className="text-xs font-bold text-foreground tabular-nums">{effort.weeksA} weeks</span>
          </div>
          <div className="h-3 rounded-full bg-secondary overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${(effort.weeksA / maxWeeks) * 100}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </div>
        </div>
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-blue-400">{nameB}</span>
            <span className="text-xs font-bold text-foreground tabular-nums">{effort.weeksB} weeks</span>
          </div>
          <div className="h-3 rounded-full bg-secondary overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-blue-400"
              initial={{ width: 0 }}
              animate={{ width: `${(effort.weeksB / maxWeeks) * 100}%` }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
