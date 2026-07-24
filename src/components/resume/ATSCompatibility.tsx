import { motion } from "framer-motion";
import { ShieldCheck, ShieldAlert, Shield, AlertTriangle } from "lucide-react";
import { useTilt } from "@/hooks/useTilt";
import type { ATSResult } from "@/lib/resumeAnalysis";

interface Props {
  ats: ATSResult;
}

const levelConfig = {
  Excellent: { icon: ShieldCheck, color: "text-emerald-400", bg: "bg-emerald-400/10", border: "border-emerald-400/20" },
  Good: { icon: Shield, color: "text-blue-400", bg: "bg-blue-400/10", border: "border-blue-400/20" },
  Average: { icon: ShieldAlert, color: "text-amber-400", bg: "bg-amber-400/10", border: "border-amber-400/20" },
  Poor: { icon: AlertTriangle, color: "text-red-400", bg: "bg-red-400/10", border: "border-red-400/20" },
};

export function ATSCompatibility({ ats }: Props) {
  const config = levelConfig[ats.level];
  const Icon = config.icon;
  const circumference = 2 * Math.PI * 30;
  const offset = circumference * (1 - ats.score / 100);
  const tilt = useTilt(2, 1.005);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
      className={`rounded-xl border ${config.border} ${config.bg} p-5 relative overflow-hidden`}
      style={tilt.style}
      {...tilt.handlers}
    >
      <div className="flex items-center gap-2 mb-4">
        <Icon className={`h-4 w-4 ${config.color}`} />
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          ATS Compatibility
        </p>
      </div>
      <div className="flex items-center gap-4">
        <div className="relative flex h-16 w-16 items-center justify-center shrink-0">
          <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 70 70">
            <circle cx="35" cy="35" r="30" fill="none" stroke="var(--color-secondary)" strokeWidth="6" />
            <motion.circle
              cx="35" cy="35" r="30"
              fill="none"
              className={config.color.replace("text", "stroke")}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${circumference}`}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </svg>
          <motion.span
            className={`text-sm font-bold tabular-nums ${config.color}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.3 }}
          >
            {ats.score}%
          </motion.span>
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-bold ${config.color}`}>{ats.level}</p>
          <p className="text-[10px] text-muted-foreground leading-relaxed mt-1">
            {ats.explanation}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
