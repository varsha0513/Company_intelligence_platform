import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronRight, CheckCircle2, Circle } from "lucide-react";
import type { InterviewStage } from "@/data/interviewJourney";
import { StageDetail } from "./StageDetail";
import { useTilt } from "@/hooks/useTilt";

interface Props {
  stages: InterviewStage[];
}

const STORAGE_KEY = "interview-stage-completion";

function loadCompleted(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCompleted(completed: Record<string, boolean>) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(completed));
  } catch {}
}

export function InterviewTimeline({ stages }: Props) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const [completed, setCompleted] = useState<Record<string, boolean>>(loadCompleted);

  const toggleComplete = (id: string) => {
    const next = { ...completed, [id]: !completed[id] };
    setCompleted(next);
    saveCompleted(next);
  };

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
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-5">
        Interactive Interview Timeline
      </p>
      <div className="relative">
        {stages.map((stage, si) => {
          const isExpanded = expanded === stage.id;
          const isCompleted = completed[stage.id] ?? false;
          const isLast = si === stages.length - 1;

          return (
            <div key={stage.id} className="relative pl-8 pb-6 last:pb-0">
              {!isLast && (
                <div className="absolute left-[13px] top-7 bottom-0 w-px bg-border" />
              )}
              <motion.button
                onClick={() => toggleComplete(stage.id)}
                className="absolute left-0 top-0.5 z-10"
                whileHover={{ scale: 1.2 }}
              >
                {isCompleted ? (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 15 }}
                  >
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                  </motion.span>
                ) : (
                  <Circle className="h-5 w-5 text-muted-foreground/50 hover:text-muted-foreground transition-colors" />
                )}
              </motion.button>
              <div
                className={`rounded-lg border px-4 py-3 cursor-pointer transition-colors ${
                  isExpanded
                    ? "border-primary/30 bg-primary/5"
                    : "border-border bg-background/30 hover:bg-secondary/20"
                }`}
                onClick={() => setExpanded(isExpanded ? null : stage.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-xs font-bold tabular-nums ${
                        isCompleted ? "text-primary" : "text-muted-foreground"
                      }`}
                    >
                      {String(si + 1).padStart(2, "0")}
                    </span>
                    <p
                      className={`text-sm font-semibold ${
                        isCompleted ? "text-primary" : "text-foreground"
                      }`}
                    >
                      {stage.title}
                    </p>
                    {isCompleted && (
                      <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[9px] font-semibold text-primary">
                        Prepared ✓
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-muted-foreground tabular-nums">
                      {stage.estimatedDuration}
                    </span>
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                </div>
              </div>
              <AnimatePresence>
                {isExpanded && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="overflow-hidden"
                  >
                    <div className="pt-3">
                      <StageDetail stage={stage} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </motion.div>
  );
}
