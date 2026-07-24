import { motion } from "framer-motion";
import { FileText, CheckCircle2 } from "lucide-react";
import type { ResumeMatchDiffResult } from "@/lib/companyComparator";

interface Props {
  nameA: string;
  nameB: string;
  diff: ResumeMatchDiffResult;
}

export function ResumeMatchDiff({ nameA, nameB, diff }: Props) {
  if (!diff.available) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <FileText className="h-4 w-4 text-primary" />
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Resume Match Difference
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
        <div className="rounded-lg border border-primary/20 bg-primary/5 p-4 text-center">
          <p className="text-[10px] text-muted-foreground">{nameA}</p>
          <p className="text-3xl font-bold text-primary tabular-nums">{diff.matchA}%</p>
        </div>
        <div className="rounded-lg border border-blue-400/20 bg-blue-400/5 p-4 text-center">
          <p className="text-[10px] text-muted-foreground">{nameB}</p>
          <p className="text-3xl font-bold text-blue-400 tabular-nums">{diff.matchB}%</p>
        </div>
      </div>

      {diff.reasons && diff.reasons.length > 0 && (
        <div className="rounded-lg bg-background/50 p-4">
          <p className="text-[10px] font-semibold text-muted-foreground mb-2">
            Your resume aligns better with {diff.betterCompany}
          </p>
          <ul className="space-y-1">
            {diff.reasons.map((r, i) => (
              <li key={i} className="text-[10px] text-foreground flex items-start gap-1.5">
                {r.startsWith("✓") ? (
                  <CheckCircle2 className="h-3 w-3 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <span className="text-muted-foreground mt-0.5">•</span>
                )}
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </motion.div>
  );
}
