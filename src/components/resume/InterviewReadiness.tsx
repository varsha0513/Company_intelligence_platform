import { motion } from "framer-motion";
import { Brain, Users, Lightbulb, MessageCircle, BookOpen, Shield } from "lucide-react";
import { useTilt } from "@/hooks/useTilt";
import type { InterviewReadinessResult } from "@/lib/resumeAnalysis";

interface Props {
  readiness: InterviewReadinessResult;
  expanded?: boolean;
}

const factors = [
  { key: "technical", label: "Technical Readiness", icon: Brain, color: "#60A5FA" },
  { key: "behavioral", label: "Behavioral Readiness", icon: Users, color: "#34D399" },
  { key: "problemSolving", label: "Problem Solving", icon: Lightbulb, color: "#FBBF24" },
  { key: "communication", label: "Communication", icon: MessageCircle, color: "#A78BFA" },
  { key: "domainKnowledge", label: "Domain Knowledge", icon: BookOpen, color: "#F87171" },
] as const;

export function InterviewReadiness({ readiness, expanded }: Props) {
  const tilt = useTilt(2, 1.005);
  const circumference = 2 * Math.PI * 36;
  const offset = circumference * (1 - readiness.confidenceScore / 100);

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
        Interview Readiness
      </p>

      <div className="flex items-center gap-4 mb-4">
        <div className="relative flex h-20 w-20 items-center justify-center shrink-0">
          <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="36" fill="none" stroke="var(--color-secondary)" strokeWidth="6" />
            <motion.circle
              cx="40" cy="40" r="36"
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
          <motion.div
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.3 }}
          >
            <span className="text-lg font-bold text-primary tabular-nums">{readiness.confidenceScore}%</span>
            <p className="text-[8px] text-muted-foreground">Confidence</p>
          </motion.div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 mb-1">
            <Shield className="h-3.5 w-3.5 text-primary" />
            <span className="text-xs font-semibold text-foreground">Confidence Score</span>
          </div>
          <p className="text-[10px] text-muted-foreground">
            Overall interview readiness based on resume analysis
          </p>
        </div>
      </div>

      <div className={`space-y-2.5 ${expanded ? "" : ""}`}>
        {(expanded ? factors : factors.slice(0, 3)).map(({ key, label, icon: Icon, color }, fi) => {
          const score = readiness[key as keyof InterviewReadinessResult] as number;
          return (
            <motion.div
              key={key}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: fi * 0.06, duration: 0.2 }}
            >
              <div className="flex items-center justify-between text-[11px] mb-0.5">
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Icon className="h-3 w-3" style={{ color }} />
                  {label}
                </span>
                <span className="font-bold text-foreground tabular-nums">{score}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${score}%` }}
                  transition={{ duration: 0.5, ease: "easeOut", delay: fi * 0.06 }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
