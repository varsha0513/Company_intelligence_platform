import { motion } from "framer-motion";
import { AlertTriangle, XCircle, MinusCircle, ListChecks } from "lucide-react";
import type { GapAnalysisResult } from "@/lib/resumeAnalysis";

interface Props {
  gaps: GapAnalysisResult;
}

function GapSection({ title, icon: Icon, items, color }: {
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
        <span className={`text-[9px] ${color} ml-auto`}>{items.length}</span>
      </div>
      <div className="flex flex-wrap gap-1">
        {items.map((item) => (
          <span
            key={item}
            className="rounded-md border border-border bg-background/50 px-2 py-0.5 text-[9px] text-muted-foreground"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

export function GapAnalysis({ gaps }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-4">
        Resume Gap Analysis
      </p>
      <div className="space-y-3">
        <GapSection title="Top Missing Skills" icon={XCircle} items={gaps.topMissingSkills} color="text-red-400" />
        <GapSection title="Missing Certifications" icon={AlertTriangle} items={gaps.missingCertifications} color="text-amber-400" />
        <GapSection title="Missing Keywords" icon={MinusCircle} items={gaps.missingKeywords} color="text-amber-400" />
        <GapSection title="Missing Technologies" icon={XCircle} items={gaps.missingTechnologies} color="text-red-400" />
        <GapSection title="Weak Project Areas" icon={ListChecks} items={gaps.weakProjectAreas} color="text-amber-400" />
        <GapSection title="Weak Experience Areas" icon={ListChecks} items={gaps.weakExperienceAreas} color="text-amber-400" />
        <GapSection title="Communication & Profile Gaps" icon={AlertTriangle} items={gaps.weakIndicators} color="text-blue-400" />
      </div>

      {gaps.redFlags.length > 0 && (
        <div className="mt-4 rounded-lg border border-red-400/20 bg-red-400/5 p-3">
          <div className="flex items-center gap-1.5 mb-2">
            <AlertTriangle className="h-3.5 w-3.5 text-red-400" />
            <p className="text-[11px] font-semibold text-red-400">Resume Red Flags</p>
          </div>
          <ul className="list-disc list-inside space-y-0.5">
            {gaps.redFlags.map((flag, i) => (
              <li key={i} className="text-[9px] text-muted-foreground">{flag}</li>
            ))}
          </ul>
        </div>
      )}
    </motion.div>
  );
}
