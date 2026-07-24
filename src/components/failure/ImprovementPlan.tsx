import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import type { ImprovementTip } from "@/lib/failureAnalysis";

interface Props {
  tips: ImprovementTip[];
}

export function ImprovementPlan({ tips }: Props) {
  const grouped: Record<string, ImprovementTip[]> = {};
  for (const tip of tips) {
    if (!grouped[tip.category]) grouped[tip.category] = [];
    grouped[tip.category].push(tip);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-border bg-card p-4"
    >
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">
        Improvement Plan
      </p>
      <div className="space-y-3">
        {Object.entries(grouped).map(([category, categoryTips], gi) => (
          <div key={category}>
            <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
              {category}
            </p>
            <div className="space-y-1.5">
              {categoryTips.map((tip, ti) => (
                <motion.div
                  key={tip.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: gi * 0.08 + ti * 0.04, duration: 0.2 }}
                  className="flex items-start gap-2 rounded-lg px-2.5 py-1.5 hover:bg-secondary/20 transition-colors"
                >
                  <ArrowUpRight className="h-3 w-3 shrink-0 mt-0.5 text-primary" />
                  <span className="text-xs text-foreground">{tip.text}</span>
                </motion.div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
