import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useTilt } from "@/hooks/useTilt";

interface Props {
  suggestions: string[];
}

export function PersonalizedSuggestions({ suggestions }: Props) {
  const tilt = useTilt(2, 1.005);
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-border bg-card p-4 relative overflow-hidden"
      style={tilt.style}
      {...tilt.handlers}
    >
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-3">
        Personalized Suggestions
      </p>
      <div className="space-y-1.5">
        {suggestions.map((suggestion, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04, duration: 0.2 }}
            className="flex items-start gap-2 rounded-lg px-2.5 py-1.5 hover:bg-secondary/20 transition-colors"
          >
            <ArrowUpRight className="h-3 w-3 shrink-0 mt-0.5 text-primary" />
            <span className="text-xs text-foreground">{suggestion}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
