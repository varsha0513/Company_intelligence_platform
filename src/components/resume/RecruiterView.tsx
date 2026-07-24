import { motion } from "framer-motion";
import { Eye, Quote } from "lucide-react";
import { useTilt } from "@/hooks/useTilt";
import type { RecruiterView as RecruiterViewType } from "@/lib/resumeAnalysis";

interface Props {
  view: RecruiterViewType;
}

export function RecruiterView({ view }: Props) {
  const tilt = useTilt(2, 1.005);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.3 }}
      className="rounded-xl border border-border bg-card p-5 relative overflow-hidden"
      style={tilt.style}
      {...tilt.handlers}
    >
      <div className="flex items-center gap-2 mb-3">
        <Eye className="h-4 w-4 text-primary" />
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Recruiter View
        </p>
      </div>
      <div className="relative rounded-lg border border-border bg-secondary/30 p-4">
        <Quote className="h-4 w-4 text-primary/40 absolute top-3 left-3" />
        <p className="text-[11px] text-foreground leading-relaxed pl-5">
          {view.summary}
        </p>
      </div>
    </motion.div>
  );
}
