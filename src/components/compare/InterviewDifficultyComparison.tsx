import { motion } from "framer-motion";
import { Brain, AlertTriangle } from "lucide-react";
import type { InterviewDifficultyComparison as InterviewDiffType } from "@/lib/companyComparator";

interface Props {
  nameA: string;
  nameB: string;
  interview: InterviewDiffType;
}

const levelColor: Record<string, string> = {
  Easy: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  Medium: "text-blue-400 bg-blue-400/10 border-blue-400/20",
  Hard: "text-amber-400 bg-amber-400/10 border-amber-400/20",
  "Very Hard": "text-red-400 bg-red-400/10 border-red-400/20",
};

export function InterviewDifficultyComparison({ nameA, nameB, interview }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <Brain className="h-4 w-4 text-primary" />
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Interview Difficulty
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Company A */}
        <div className="rounded-xl border border-border bg-secondary/30 p-4">
          <p className="text-xs font-semibold text-primary mb-2">{nameA}</p>
          <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${levelColor[interview.levelA] ?? ""}`}>
            {interview.levelA}
          </span>
          <div className="mt-2 h-2 rounded-full bg-secondary overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-primary"
              initial={{ width: 0 }}
              animate={{ width: `${interview.scoreA}%` }}
              transition={{ duration: 0.6 }}
            />
          </div>
          <p className="text-[10px] text-muted-foreground mt-2">{interview.explanationA}</p>
        </div>

        {/* Company B */}
        <div className="rounded-xl border border-border bg-secondary/30 p-4">
          <p className="text-xs font-semibold text-blue-400 mb-2">{nameB}</p>
          <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${levelColor[interview.levelB] ?? ""}`}>
            {interview.levelB}
          </span>
          <div className="mt-2 h-2 rounded-full bg-secondary overflow-hidden">
            <motion.div
              className="h-full rounded-full bg-blue-400"
              initial={{ width: 0 }}
              animate={{ width: `${interview.scoreB}%` }}
              transition={{ duration: 0.6 }}
            />
          </div>
          <p className="text-[10px] text-muted-foreground mt-2">{interview.explanationB}</p>
        </div>
      </div>
    </motion.div>
  );
}
