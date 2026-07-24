import { motion } from "framer-motion";
import { Star, Target, Calendar } from "lucide-react";
import { useTilt } from "@/hooks/useTilt";

interface Props {
  interviewConfidence: number;
  estimatedSuccessProbability: number;
  preparationRemaining: string;
}

export function FinalPrediction({
  interviewConfidence,
  estimatedSuccessProbability,
  preparationRemaining,
}: Props) {
  const successColor =
    estimatedSuccessProbability >= 80
      ? "text-emerald-400"
      : estimatedSuccessProbability >= 60
        ? "text-blue-400"
        : estimatedSuccessProbability >= 40
          ? "text-amber-400"
          : "text-red-400";

  const circumference = 2 * Math.PI * 42;
  const offset = circumference * (1 - estimatedSuccessProbability / 100);
  const tilt = useTilt(3, 1.01);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35 }}
      className="rounded-xl border border-primary/20 bg-primary/5 p-5 relative overflow-hidden"
      style={tilt.style}
      {...tilt.handlers}
    >
      <p className="text-[10px] font-semibold uppercase tracking-widest text-primary mb-4">
        Final Prediction
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="text-center">
          <p className="text-[10px] text-muted-foreground mb-1.5">Interview Confidence</p>
          <div className="flex items-center justify-center gap-0.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`h-5 w-5 ${s <= interviewConfidence ? "text-primary fill-primary" : "text-muted-foreground/30"}`}
              />
            ))}
          </div>
        </div>
        <div className="text-center">
          <p className="text-[10px] text-muted-foreground mb-2">Estimated Success Probability</p>
          <div className="relative mx-auto flex h-20 w-20 items-center justify-center">
            <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50" cy="50" r="42"
                fill="none"
                stroke="var(--color-secondary)"
                strokeWidth="6"
              />
              <motion.circle
                cx="50" cy="50" r="42"
                fill="none"
                stroke="#F5A623"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${circumference}`}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset: offset }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </svg>
            <motion.span
              className={`text-lg font-bold tabular-nums ${successColor}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.3 }}
            >
              {estimatedSuccessProbability}%
            </motion.span>
          </div>
        </div>
        <div className="text-center flex flex-col items-center justify-center">
          <p className="text-[10px] text-muted-foreground mb-1.5">Preparation Remaining</p>
          <Calendar className="h-5 w-5 text-primary mx-auto mb-1" />
          <p className="text-lg font-bold text-foreground tabular-nums">{preparationRemaining}</p>
        </div>
      </div>
    </motion.div>
  );
}
