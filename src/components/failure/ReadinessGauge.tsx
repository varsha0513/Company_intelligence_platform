import { motion } from "framer-motion";
import { getReadinessLabel, getReadinessColor } from "@/lib/failureAnalysis";
import { useTilt } from "@/hooks/useTilt";

interface Props {
  score: number;
}

export function ReadinessGauge({ score }: Props) {
  const label = getReadinessLabel(score);
  const color = getReadinessColor(score);
  const tilt = useTilt(3, 1.01);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35 }}
      className="rounded-xl border border-border bg-card p-5 text-center relative overflow-hidden"
      style={tilt.style}
      {...tilt.handlers}
    >
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">
        Interview Readiness
      </p>
      <div className="relative mx-auto flex h-24 w-24 items-center justify-center">
        <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50" cy="50" r="42"
            fill="none"
            stroke="var(--color-secondary)"
            strokeWidth="8"
          />
          <motion.circle
            cx="50" cy="50" r="42"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 42}`}
            initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
            animate={{
              strokeDashoffset: 2 * Math.PI * 42 * (1 - score / 100),
            }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </svg>
        <motion.span
          className="text-2xl font-bold tabular-nums"
          style={{ color }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.3 }}
        >
          {score}%
        </motion.span>
      </div>
      <p className="mt-2 text-sm font-semibold" style={{ color }}>
        {label}
      </p>
      <p className="mt-1 text-[10px] text-muted-foreground">
        {score >= 80
          ? "You're well-prepared. Focus on refining interview delivery."
          : score >= 60
            ? "Good foundation. Targeted work on weak areas will help."
            : score >= 40
              ? "Average readiness. A structured preparation plan is needed."
              : "Significant preparation needed across multiple areas."}
      </p>
    </motion.div>
  );
}
