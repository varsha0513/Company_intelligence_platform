import { useCallback } from "react";
import { motion } from "framer-motion";
import { CheckSquare, Square, ClipboardList } from "lucide-react";
import type { ChecklistItem } from "@/lib/resumeAnalysis";

interface Props {
  items: ChecklistItem[];
  onChange: (items: ChecklistItem[]) => void;
}

export function ImprovementChecklist({ items, onChange }: Props) {
  const toggleItem = useCallback((id: string) => {
    const updated = items.map((item) =>
      item.id === id ? { ...item, checked: !item.checked } : item,
    );
    onChange(updated);
  }, [items, onChange]);

  const completed = items.filter((i) => i.checked).length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-4 w-4 text-primary" />
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Resume Improvement Checklist
          </p>
        </div>
        <span className="text-[10px] text-muted-foreground tabular-nums">
          {completed}/{items.length} completed
        </span>
      </div>

      <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden mb-4">
        <motion.div
          className="h-full rounded-full bg-emerald-400"
          initial={{ width: 0 }}
          animate={{ width: items.length > 0 ? `${(completed / items.length) * 100}%` : "0%" }}
          transition={{ duration: 0.4 }}
        />
      </div>

      <div className="space-y-1">
        {items.map((item, i) => (
          <motion.button
            key={item.id}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03, duration: 0.15 }}
            onClick={() => toggleItem(item.id)}
            className="w-full flex items-center gap-3 rounded-lg p-2.5 text-left hover:bg-secondary/40 transition-colors"
          >
            {item.checked ? (
              <CheckSquare className="h-4 w-4 text-emerald-400 shrink-0" />
            ) : (
              <Square className="h-4 w-4 text-muted-foreground shrink-0" />
            )}
            <span className={`text-[11px] flex-1 ${
              item.checked ? "line-through text-muted-foreground" : "text-foreground"
            }`}>
              {item.text}
            </span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
