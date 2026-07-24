import { motion } from "framer-motion";
import { TrendingUp, ThumbsUp, MinusCircle, ThumbsDown } from "lucide-react";
import { useTilt } from "@/hooks/useTilt";
import type { SuccessPrediction as SuccessPredictionType } from "@/lib/resumeAnalysis";

interface Props {
  prediction: SuccessPredictionType;
  expanded?: boolean;
}

const levelColor: Record<string, string> = {
  "Very High": "text-emerald-400",
  High: "text-blue-400",
  Moderate: "text-amber-400",
  Low: "text-red-400",
};

const impactIcon = {
  positive: ThumbsUp,
  negative: ThumbsDown,
  neutral: MinusCircle,
};

const impactColor = {
  positive: "text-emerald-400",
  negative: "text-red-400",
  neutral: "text-muted-foreground",
};

export function SuccessPrediction({ prediction, expanded }: Props) {
  const tilt = useTilt(2, 1.005);
  const circumference = 2 * Math.PI * 38;
  const offset = circumference * (1 - prediction.probability / 100);
  const color = levelColor[prediction.level];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.15 }}
      className="rounded-xl border border-primary/20 bg-primary/5 p-5 relative overflow-hidden"
      style={tilt.style}
      {...tilt.handlers}
    >
      <div className="flex items-center gap-2 mb-3">
        <TrendingUp className="h-4 w-4 text-primary" />
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Placement Success Prediction
        </p>
      </div>

      <div className="flex items-center gap-4 mb-4">
        <div className="relative flex h-20 w-20 items-center justify-center shrink-0">
          <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 84 84">
            <circle cx="42" cy="42" r="38" fill="none" stroke="var(--color-secondary)" strokeWidth="6" />
            <motion.circle
              cx="42" cy="42" r="38"
              fill="none"
              className={color.replace("text", "stroke")}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={`${circumference}`}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1, ease: "easeOut" }}
            />
          </svg>
          <motion.div
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.3 }}
          >
            <span className={`text-lg font-bold tabular-nums ${color}`}>{prediction.probability}%</span>
            <p className="text-[8px] text-muted-foreground">Success</p>
          </motion.div>
        </div>
        <div>
          <p className={`text-sm font-bold ${color}`}>{prediction.level}</p>
          <p className="text-[10px] text-muted-foreground">Success Probability</p>
        </div>
      </div>

      <div className={`space-y-2 ${expanded ? "" : ""}`}>
        <p className="text-[10px] font-semibold text-muted-foreground mb-1.5">Influencing Factors</p>
        {(expanded ? prediction.factors : prediction.factors.slice(0, 3)).map((factor, fi) => {
          const Icon = impactIcon[factor.impact];
          const ic = impactColor[factor.impact];
          return (
            <motion.div
              key={factor.label}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: fi * 0.06, duration: 0.2 }}
              className="flex items-start gap-2 rounded-lg bg-background/40 p-2"
            >
              <Icon className={`h-3 w-3 shrink-0 mt-0.5 ${ic}`} />
              <div className="min-w-0">
                <p className="text-[10px] font-medium text-foreground">{factor.label}</p>
                <p className="text-[9px] text-muted-foreground">{factor.detail}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
