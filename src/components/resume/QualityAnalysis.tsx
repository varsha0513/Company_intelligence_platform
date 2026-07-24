import { motion } from "framer-motion";
import type { QualityMetric } from "@/lib/resumeAnalysis";

interface Props {
  metrics: QualityMetric[];
}

const statusColor: Record<string, string> = {
  Good: "text-emerald-400",
  Average: "text-blue-400",
  "Needs Improvement": "text-amber-400",
  Poor: "text-red-400",
};

const barColor: Record<string, string> = {
  Good: "bg-emerald-400",
  Average: "bg-blue-400",
  "Needs Improvement": "bg-amber-400",
  Poor: "bg-red-400",
};

export function QualityAnalysis({ metrics }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-4">
        Resume Quality Analysis
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {metrics.map((metric, i) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04, duration: 0.2 }}
            className="rounded-lg border border-border bg-secondary/30 p-3"
          >
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-medium text-foreground">{metric.label}</span>
              <div className="flex items-center gap-2">
                <span className={`text-[11px] font-semibold tabular-nums ${statusColor[metric.status]}`}>
                  {metric.score}%
                </span>
                <span className={`text-[9px] px-1.5 py-0.5 rounded-full ${statusColor[metric.status]} ${
                  metric.status === "Good" ? "bg-emerald-400/10" :
                  metric.status === "Average" ? "bg-blue-400/10" :
                  metric.status === "Needs Improvement" ? "bg-amber-400/10" :
                  "bg-red-400/10"
                }`}>
                  {metric.status}
                </span>
              </div>
            </div>
            <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden mb-1.5">
              <motion.div
                className={`h-full rounded-full ${barColor[metric.status]}`}
                initial={{ width: 0 }}
                animate={{ width: `${metric.score}%` }}
                transition={{ duration: 0.6, ease: "easeOut", delay: i * 0.04 }}
              />
            </div>
            <p className="text-[9px] text-muted-foreground leading-relaxed">
              {metric.suggestion}
            </p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
