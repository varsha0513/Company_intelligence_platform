import { motion } from "framer-motion";
import { CheckCircle2, XCircle, MinusCircle } from "lucide-react";
import type { ResumeSection } from "@/lib/resumeAnalysis";

interface Props {
  sections: ResumeSection[];
}

const statusIcon = {
  Present: CheckCircle2,
  Missing: XCircle,
  "Needs Improvement": MinusCircle,
};

const statusColor = {
  Present: "text-emerald-400",
  Missing: "text-red-400",
  "Needs Improvement": "text-amber-400",
};

const statusBg = {
  Present: "bg-emerald-400/10 border-emerald-400/20",
  Missing: "bg-red-400/10 border-red-400/20",
  "Needs Improvement": "bg-amber-400/10 border-amber-400/20",
};

export function SectionAnalysis({ sections }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.3 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Resume Section Analysis
        </p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
        {sections.map((section, i) => {
          const Icon = statusIcon[section.present];
          const color = statusColor[section.present];
          const bg = statusBg[section.present];
          return (
            <motion.div
              key={section.name}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.04, duration: 0.2 }}
              className={`rounded-lg border ${bg} p-2.5 flex items-start gap-2`}
            >
              <Icon className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${color}`} />
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-foreground truncate">{section.name}</p>
                <p className={`text-[9px] ${color}`}>{section.present}</p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
