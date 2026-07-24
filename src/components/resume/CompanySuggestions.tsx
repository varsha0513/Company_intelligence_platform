import { motion } from "framer-motion";
import { Lightbulb, Building2 } from "lucide-react";

interface Props {
  suggestions: string[];
  companyName: string;
}

export function CompanySuggestions({ suggestions, companyName }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.35 }}
      className="rounded-xl border border-primary/20 bg-primary/5 p-5"
    >
      <div className="flex items-center gap-2 mb-3">
        <Building2 className="h-4 w-4 text-primary" />
        <p className="text-[10px] font-semibold uppercase tracking-widest text-primary">
          Company-specific Suggestions — {companyName}
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {suggestions.map((s, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08, duration: 0.2 }}
            className="flex items-start gap-2 rounded-lg bg-background/50 p-3"
          >
            <Lightbulb className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
            <p className="text-[11px] text-foreground leading-relaxed">{s}</p>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
