import { motion } from "framer-motion";
import { Brain, Star } from "lucide-react";
import type { InterviewReadinessDiffResult } from "@/lib/companyComparator";

interface Props {
  nameA: string;
  nameB: string;
  diff: InterviewReadinessDiffResult;
}

export function InterviewReadinessDiff({ nameA, nameB, diff }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <Brain className="h-4 w-4 text-primary" />
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Interview Readiness — Expected Preparation
        </p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Company A */}
        <div className="space-y-2.5">
          <p className="text-[11px] font-semibold text-primary">{nameA}</p>
          {diff.skillsA.slice(0, 8).map((s) => (
            <div key={s.name} className="flex items-center justify-between">
              <span className="text-[10px] text-foreground truncate mr-2">{s.name}</span>
              <div className="flex shrink-0">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-3 w-3 ${star <= s.rating ? "text-primary fill-primary" : "text-muted-foreground/30"}`}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Company B */}
        <div className="space-y-2.5">
          <p className="text-[11px] font-semibold text-blue-400">{nameB}</p>
          {diff.skillsB.slice(0, 8).map((s) => (
            <div key={s.name} className="flex items-center justify-between">
              <span className="text-[10px] text-foreground truncate mr-2">{s.name}</span>
              <div className="flex shrink-0">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-3 w-3 ${star <= s.rating ? "text-blue-400 fill-blue-400" : "text-muted-foreground/30"}`}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
