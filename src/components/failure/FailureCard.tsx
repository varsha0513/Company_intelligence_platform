import { motion } from "framer-motion";
import {
  MessageSquare, BrainCircuit, Code, GitBranch, Database, Server, Monitor, Wifi,
  Calculator, FileText, FolderGit2, Briefcase, Users, Handshake, Layers, Cloud,
  Bug, Zap, Clock, GitCommit, Search, type LucideIcon,
} from "lucide-react";
import type { FailureCategory } from "@/lib/failureAnalysis";
import { useTilt } from "@/hooks/useTilt";

const ICON_MAP: Record<string, LucideIcon> = {
  MessageSquare, BrainCircuit, Code, GitBranch, Database, Server, Monitor, Wifi,
  Calculator, FileText, FolderGit2, Briefcase, Users, Handshake, Layers, Cloud,
  Bug, Zap, Clock, GitCommit, Search,
};

interface Props {
  category: FailureCategory;
  index: number;
}

const severityOrder = { Critical: 0, High: 1, Medium: 2, Low: 3 };

export function FailureCard({ category, index }: Props) {
  const Icon = ICON_MAP[category.icon] ?? BrainCircuit;
  const severityIndex = severityOrder[category.severity];
  const tilt = useTilt(3, 1.01);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="rounded-xl border border-border bg-card p-4 hover:border-primary/30 transition-colors relative overflow-hidden"
      style={tilt.style}
      {...tilt.handlers}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-primary/3 via-transparent to-transparent pointer-events-none" />
      <div className="flex items-start gap-3 relative z-10">
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
          style={{ backgroundColor: `${category.color}20` }}
        >
          <Icon className="h-4.5 w-4.5" style={{ color: category.color }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-foreground truncate">{category.title}</p>
            <div className="flex items-center gap-2 shrink-0">
              <span
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  severityIndex <= 0
                    ? "bg-red-500/15 text-red-400"
                    : severityIndex <= 1
                      ? "bg-amber-500/15 text-amber-400"
                      : "bg-blue-500/15 text-blue-400"
                }`}
              >
                {category.severity}
              </span>
            </div>
          </div>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{category.description}</p>
          <div className="mt-3 flex items-center gap-3">
            <div className="flex-1">
              <div className="flex items-center justify-between text-[10px] mb-1">
                <span className="text-muted-foreground">Risk Score</span>
                <span className="font-bold text-foreground tabular-nums">{category.score}%</span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: category.color }}
                  initial={{ width: 0 }}
                  animate={{ width: `${category.score}%` }}
                  transition={{ duration: 0.6, ease: "easeOut", delay: index * 0.05 }}
                />
              </div>
            </div>
            <span className="text-[10px] text-muted-foreground tabular-nums shrink-0">
              {category.confidence}% confidence
            </span>
          </div>
          <p className="text-[11px] text-muted-foreground/70 mt-2 italic">
            {category.preparationAdvice}
          </p>
          <p className="text-[10px] font-medium mt-1.5" style={{ color: category.color }}>
            {category.estimatedImpact}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
