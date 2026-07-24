import { motion } from "framer-motion";
import { AlertTriangle } from "lucide-react";
import type { CommonMistake } from "@/lib/failureAnalysis";

interface Props {
  mistakes: CommonMistake[];
}

export function CommonMistakes({ mistakes }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-border bg-card p-4"
    >
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">
        Common Candidate Mistakes
      </p>
      <div className="space-y-2">
        {mistakes.map((m, i) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04, duration: 0.2 }}
            className="flex items-start gap-2.5 rounded-lg bg-secondary/20 px-3 py-2"
          >
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-400" />
            <div>
              <p className="text-xs font-medium text-foreground">{m.text}</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{m.detail}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
