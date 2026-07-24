import { motion } from "framer-motion";
import { Star, Clock, Layers, Target, Calendar, Users } from "lucide-react";
import type { JourneySummary } from "@/data/interviewJourney";
import { useTilt } from "@/hooks/useTilt";

interface Props {
  summary: JourneySummary;
}

export function InterviewSummary({ summary }: Props) {
  const items = [
    {
      icon: Star,
      label: "Overall Difficulty",
      value: (
        <div className="flex items-center gap-0.5">
          {[1, 2, 3, 4, 5].map((s) => (
            <Star
              key={s}
              className={`h-3.5 w-3.5 ${s <= summary.overallDifficulty ? "text-primary fill-primary" : "text-muted-foreground/30"}`}
            />
          ))}
        </div>
      ),
    },
    { icon: Clock, label: "Estimated Hiring Time", value: summary.estimatedHiringTime },
    { icon: Layers, label: "Total Interview Rounds", value: String(summary.totalRounds) },
    {
      icon: Target,
      label: "Expected Success Rate",
      value: (
        <span className="font-bold tabular-nums text-emerald-400">{summary.expectedSuccessRate}%</span>
      ),
    },
    { icon: Calendar, label: "Recommended Preparation", value: summary.recommendedPreparation },
    { icon: Users, label: "Application Volume", value: summary.applicationVolume },
  ];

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
        Overall Interview Summary
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {items.map((item, i) => (
          <motion.div
            key={item.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.25 }}
            className="rounded-lg bg-secondary/20 p-3"
          >
            <div className="flex items-center gap-1.5 mb-1.5">
              <item.icon className="h-3 w-3 text-muted-foreground" />
              <p className="text-[10px] text-muted-foreground truncate">{item.label}</p>
            </div>
            <div className="text-sm font-semibold text-foreground">{item.value}</div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
