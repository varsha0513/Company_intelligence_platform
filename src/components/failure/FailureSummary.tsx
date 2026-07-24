import { motion } from "framer-motion";
import type { FailureCategory } from "@/lib/failureAnalysis";
import { useTilt } from "@/hooks/useTilt";

interface Props {
  categories: FailureCategory[];
}

export function FailureSummary({ categories }: Props) {
  const critical = categories.filter((c) => c.severity === "Critical").length;
  const high = categories.filter((c) => c.severity === "High").length;
  const medium = categories.filter((c) => c.severity === "Medium").length;
  const avgScore = Math.round(categories.reduce((s, c) => s + c.score, 0) / categories.length);
  const topArea = categories[0];
  const tilt = useTilt(3, 1.01);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-border bg-card p-5 relative overflow-hidden"
      style={tilt.style}
      {...tilt.handlers}
    >
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-4">
        Analysis Summary
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <p className="text-2xl font-bold text-red-400 tabular-nums">{critical}</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">Critical Risks</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-amber-400 tabular-nums">{high}</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">High Risks</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-blue-400 tabular-nums">{medium}</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">Medium Risks</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-foreground tabular-nums">{avgScore}%</p>
          <p className="text-[10px] text-muted-foreground mt-0.5">Avg Risk Score</p>
        </div>
      </div>
      {topArea && (
        <div className="mt-4 rounded-lg bg-secondary/30 px-3 py-2">
          <p className="text-xs text-muted-foreground">
            <span className="font-semibold text-foreground">Biggest Gap:</span>{" "}
            {topArea.title} ({topArea.score}% risk)
          </p>
        </div>
      )}
    </motion.div>
  );
}
