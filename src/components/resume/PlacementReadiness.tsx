import { motion } from "framer-motion";
import { CheckCircle, ArrowRightCircle, AlertCircle, XCircle } from "lucide-react";
import { useTilt } from "@/hooks/useTilt";
import type { PlacementReadinessResult } from "@/lib/resumeAnalysis";

interface Props {
  readiness: PlacementReadinessResult;
}

const levelConfig = {
  Ready: { icon: CheckCircle, color: "text-emerald-400", bg: "bg-emerald-400/10", border: "border-emerald-400/20" },
  "Almost Ready": { icon: ArrowRightCircle, color: "text-blue-400", bg: "bg-blue-400/10", border: "border-blue-400/20" },
  "Needs Improvement": { icon: AlertCircle, color: "text-amber-400", bg: "bg-amber-400/10", border: "border-amber-400/20" },
  "Not Ready": { icon: XCircle, color: "text-red-400", bg: "bg-red-400/10", border: "border-red-400/20" },
};

export function PlacementReadiness({ readiness }: Props) {
  const config = levelConfig[readiness.level];
  const Icon = config.icon;
  const tilt = useTilt(2, 1.005);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      className={`rounded-xl border ${config.border} ${config.bg} p-5 relative overflow-hidden`}
      style={tilt.style}
      {...tilt.handlers}
    >
      <div className="flex items-center gap-2 mb-4">
        <Icon className={`h-4 w-4 ${config.color}`} />
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Placement Readiness
        </p>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-secondary">
          <Icon className={`h-8 w-8 ${config.color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-bold ${config.color}`}>{readiness.level}</p>
          <div className="mt-2 h-1.5 w-full rounded-full bg-secondary overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${config.color.replace("text", "bg")}`}
              initial={{ width: 0 }}
              animate={{ width: `${readiness.score}%` }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            />
          </div>
          <p className="text-[10px] text-muted-foreground mt-1">
            Score: {readiness.score}/100
          </p>
        </div>
      </div>
    </motion.div>
  );
}
