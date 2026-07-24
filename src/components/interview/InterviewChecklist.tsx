import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, Circle } from "lucide-react";
import { useTilt } from "@/hooks/useTilt";

interface Props {
  items: string[];
}

const STORAGE_KEY = "interview-checklist-journey";

interface ChecklistState {
  [item: string]: boolean;
}

function loadState(): ChecklistState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveState(state: ChecklistState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

export function InterviewChecklist({ items }: Props) {
  const [state, setState] = useState<ChecklistState>(loadState);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const toggle = useCallback((item: string) => {
    setState((prev) => ({ ...prev, [item]: !prev[item] }));
  }, []);

  const checked = items.filter((i) => state[i]).length;
  const total = items.length;
  const pct = total > 0 ? Math.round((checked / total) * 100) : 0;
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
      <div className="flex items-center justify-between mb-3">
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Preparation Checklist
        </p>
        <span className="text-xs font-bold text-foreground tabular-nums">
          {checked}/{total}
        </span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden mb-4">
        <motion.div
          className="h-full rounded-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>
      <div className="space-y-1">
        {items.map((item, i) => (
          <motion.button
            key={item}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03, duration: 0.2 }}
            onClick={() => toggle(item)}
            className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-secondary/40"
          >
            {state[item] ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
            ) : (
              <Circle className="h-4 w-4 shrink-0 text-muted-foreground" />
            )}
            <span
              className={`text-xs ${
                state[item] ? "text-muted-foreground line-through" : "text-foreground"
              }`}
            >
              {item}
            </span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
