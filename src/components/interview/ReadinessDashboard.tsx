import { motion } from "framer-motion";
import { useTilt } from "@/hooks/useTilt";

interface ReadinessFactor {
  label: string;
  score: number;
  color: string;
}

interface Props {
  readinessScore: number;
  factors: ReadinessFactor[];
}

export function ReadinessDashboard({ readinessScore, factors }: Props) {
  const circumference = 2 * Math.PI * 42;
  const offset = circumference * (1 - readinessScore / 100);
  const tilt = useTilt(2, 1.005);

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
        Readiness Dashboard
      </p>
      <div className="flex flex-col sm:flex-row items-center gap-6">
        <div className="relative flex h-28 w-28 items-center justify-center shrink-0">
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
              stroke="#F5A623"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${circumference}`}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </svg>
          <motion.span
            className="text-2xl font-bold text-primary tabular-nums"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.3 }}
          >
            {readinessScore}%
          </motion.span>
        </div>
        <div className="flex-1 space-y-2.5 w-full">
          {factors.map((factor, fi) => (
            <motion.div
              key={factor.label}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: fi * 0.08, duration: 0.25 }}
            >
              <div className="flex items-center justify-between text-[11px] mb-0.5">
                <span className="text-muted-foreground">{factor.label}</span>
                <span className="font-bold text-foreground tabular-nums">{factor.score}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: factor.color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${factor.score}%` }}
                  transition={{ duration: 0.6, ease: "easeOut", delay: fi * 0.08 }}
                />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
