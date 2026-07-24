import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { CheckCircle2, XCircle, AlertTriangle, Sparkles, Copy, Check } from "lucide-react";
import type { KeywordAnalysis } from "@/lib/resumeAnalysis";

interface Props {
  analysis: KeywordAnalysis;
}

export function KeywordOptimizer({ analysis }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    const text = [
      "=== Matched Keywords ===",
      ...analysis.matched,
      "",
      "=== Missing Keywords ===",
      ...analysis.missing,
      "",
      "=== High Priority Keywords ===",
      ...analysis.highPriority,
      "",
      "=== Recommended Keywords ===",
      ...analysis.recommended,
    ].join("\n");
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [analysis]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-primary" />
          <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
            Resume Keyword Optimizer
          </p>
        </div>
        <button
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-[10px] font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          {copied ? (
            <><Check className="h-3 w-3 text-emerald-400" /> Copied</>
          ) : (
            <><Copy className="h-3 w-3" /> Copy Keywords</>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-lg border border-emerald-400/20 bg-emerald-400/5 p-3">
          <div className="flex items-center gap-1.5 mb-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
            <p className="text-[11px] font-semibold text-emerald-400">
              Matched Keywords ({analysis.matched.length})
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {analysis.matched.map((k) => (
              <span key={k} className="rounded-md bg-emerald-400/10 text-emerald-400 px-2 py-0.5 text-[9px] font-medium">
                {k}
              </span>
            ))}
            {analysis.matched.length === 0 && (
              <p className="text-[9px] text-muted-foreground">No keywords matched</p>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-red-400/20 bg-red-400/5 p-3">
          <div className="flex items-center gap-1.5 mb-2">
            <XCircle className="h-3.5 w-3.5 text-red-400" />
            <p className="text-[11px] font-semibold text-red-400">
              Missing Keywords ({analysis.missing.length})
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {analysis.missing.map((k) => (
              <span key={k} className="rounded-md bg-red-400/10 text-red-400 px-2 py-0.5 text-[9px] font-medium">
                {k}
              </span>
            ))}
            {analysis.missing.length === 0 && (
              <p className="text-[9px] text-muted-foreground">All keywords matched</p>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-amber-400/20 bg-amber-400/5 p-3">
          <div className="flex items-center gap-1.5 mb-2">
            <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
            <p className="text-[11px] font-semibold text-amber-400">
              High Priority Keywords ({analysis.highPriority.length})
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {analysis.highPriority.map((k) => (
              <span key={k} className="rounded-md bg-amber-400/10 text-amber-400 px-2 py-0.5 text-[9px] font-medium">
                {k}
              </span>
            ))}
            {analysis.highPriority.length === 0 && (
              <p className="text-[9px] text-muted-foreground">No high priority gaps</p>
            )}
          </div>
        </div>

        <div className="rounded-lg border border-blue-400/20 bg-blue-400/5 p-3">
          <div className="flex items-center gap-1.5 mb-2">
            <Sparkles className="h-3.5 w-3.5 text-blue-400" />
            <p className="text-[11px] font-semibold text-blue-400">
              Recommended Keywords ({analysis.recommended.length})
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            {analysis.recommended.map((r) => (
              <span key={r} className="rounded-md bg-blue-400/10 text-blue-400 px-2 py-0.5 text-[9px] font-medium">
                {r}
              </span>
            ))}
            {analysis.recommended.length === 0 && (
              <p className="text-[9px] text-muted-foreground">All keywords recommended</p>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
