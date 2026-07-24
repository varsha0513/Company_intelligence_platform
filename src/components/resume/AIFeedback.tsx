import { motion } from "framer-motion";
import { Sparkles, ThumbsUp, ThumbsDown, Target, Zap, TrendingUp } from "lucide-react";
import type { AIFeedback as AIFeedbackType } from "@/lib/resumeAnalysis";

interface Props {
  feedback: AIFeedbackType;
}

function Section({ title, icon: Icon, items, color }: {
  title: string;
  icon: React.ElementType;
  items: string[];
  color: string;
}) {
  if (items.length === 0) return null;
  return (
    <div className="rounded-lg border border-border bg-secondary/30 p-3">
      <div className="flex items-center gap-1.5 mb-2">
        <Icon className={`h-3.5 w-3.5 ${color}`} />
        <p className="text-[11px] font-semibold text-foreground">{title}</p>
      </div>
      <ul className="space-y-1">
        {items.map((item, i) => (
          <li key={i} className="flex items-start gap-1.5">
            <span className={`text-[9px] ${color} mt-0.5`}>•</span>
            <span className="text-[10px] text-muted-foreground">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function AIFeedback({ feedback }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="h-4 w-4 text-primary" />
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          AI Resume Feedback
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Section title="Strengths" icon={ThumbsUp} items={feedback.strengths} color="text-emerald-400" />
        <Section title="Weaknesses" icon={ThumbsDown} items={feedback.weaknesses} color="text-red-400" />
        <Section title="Priority Improvements" icon={Target} items={feedback.priorityImprovements} color="text-amber-400" />
        <Section title="Quick Wins" icon={Zap} items={feedback.quickWins} color="text-blue-400" />
        <div className="sm:col-span-2">
          <Section title="Long-term Improvements" icon={TrendingUp} items={feedback.longTermImprovements} color="text-purple-400" />
        </div>
      </div>
    </motion.div>
  );
}
