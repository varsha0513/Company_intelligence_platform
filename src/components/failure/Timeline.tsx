import { motion } from "framer-motion";
import { CheckCircle2, Circle } from "lucide-react";
import type { WeekPlan } from "@/lib/failureAnalysis";

interface Props {
  weeks: WeekPlan[];
}

export function Timeline({ weeks }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-border bg-card p-4"
    >
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-4">
        4-Week Preparation Timeline
      </p>
      <div className="space-y-4">
        {weeks.map((week, wi) => (
          <motion.div
            key={week.week}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: wi * 0.1, duration: 0.25 }}
            className="relative pl-6"
          >
            <div className="absolute left-0 top-0 flex flex-col items-center">
              <div className="flex h-5 w-5 items-center justify-center rounded-full border border-primary/40 bg-card text-[9px] font-bold text-primary">
                {week.week}
              </div>
              {wi < weeks.length - 1 && (
                <div className="mt-1 h-full w-px bg-border" />
              )}
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">{week.title}</p>
              <ul className="mt-2 space-y-1.5">
                {week.items.map((item, ii) => (
                  <li key={ii} className="flex items-start gap-2">
                    <Circle className="h-3 w-3 shrink-0 mt-0.5 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
