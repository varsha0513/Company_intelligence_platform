import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

interface Props {
  insight: string;
}

export function AIInsight({ insight }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35 }}
      className="rounded-xl border border-primary/20 bg-primary/5 p-4"
    >
      <div className="flex items-center gap-2 mb-2">
        <Sparkles className="h-3.5 w-3.5 text-primary" />
        <p className="text-[10px] font-semibold uppercase tracking-widest text-primary">
          AI Insight
        </p>
      </div>
      <p className="text-sm text-foreground leading-relaxed">{insight}</p>
    </motion.div>
  );
}
