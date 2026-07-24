import { useEffect } from "react";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { CompanyLogo } from "@/components/CompanyLogo";
import { AttributeRadar } from "./AttributeRadar";
import { getTopReasons, generateExplanation, type CompanyScores } from "@/lib/decisionMatrix";

interface Props {
  companyA: CompanyScores;
  companyB: CompanyScores;
  open: boolean;
  onClose: () => void;
}

const COMPARE_KEYS = [
  { key: "learning", label: "Learning" },
  { key: "salary", label: "Salary" },
  { key: "brand", label: "Brand" },
  { key: "remote", label: "Remote" },
  { key: "benefits", label: "Benefits" },
  { key: "innovation", label: "Innovation" },
  { key: "careerGrowth", label: "Career Growth" },
  { key: "tech", label: "Technology" },
];

export function ComparisonDrawer({ companyA, companyB, open, onClose }: Props) {
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  const explanation = generateExplanation(
    companyB.name,
    companyB.scores,
    Object.fromEntries(COMPARE_KEYS.map((k) => [k.key, 5])),
  );

  const topReasonsB = getTopReasons(companyB.scores, Object.fromEntries(COMPARE_KEYS.map((k) => [k.key, 5])), 3);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black z-40"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 250 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md z-50 bg-card border-l border-border shadow-xl overflow-y-auto"
          >
            <div className="sticky top-0 bg-card border-b border-border px-4 py-3 flex items-center justify-between z-10">
              <h3 className="text-sm font-semibold text-foreground">Compare</h3>
              <button onClick={onClose} className="rounded-md p-1 hover:bg-secondary">
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>

            <div className="p-4 space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-border p-3 text-center">
                  <CompanyLogo name={companyA.name} fallbackUrl={companyA.logoUrl} size={36} />
                  <p className="text-xs font-semibold text-foreground mt-2">{companyA.name}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {Math.round((companyA.weightedScore / 10) * 100)}% match
                  </p>
                </div>
                <div className="rounded-lg border border-border p-3 text-center">
                  <CompanyLogo name={companyB.name} fallbackUrl={companyB.logoUrl} size={36} />
                  <p className="text-xs font-semibold text-foreground mt-2">{companyB.name}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {Math.round((companyB.weightedScore / 10) * 100)}% match
                  </p>
                </div>
              </div>

              <AttributeRadar
                scoresA={companyA.scores}
                labelA={companyA.name}
                scoresB={companyB.scores}
                labelB={companyB.name}
              />

              <div className="space-y-2">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  Attribute Comparison
                </p>
                {COMPARE_KEYS.map(({ key, label }) => {
                  const aVal = companyA.scores[key] ?? 5;
                  const bVal = companyB.scores[key] ?? 5;
                  const diff = bVal - aVal;
                  return (
                    <div key={key} className="flex items-center gap-2 text-xs">
                      <span className="w-24 text-muted-foreground">{label}</span>
                      <div className="flex-1 flex items-center gap-2">
                        <span className="w-4 text-right tabular-nums text-foreground">{aVal}</span>
                        <div className="flex-1 h-1 rounded-full bg-secondary overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary"
                            style={{ width: `${(aVal / 10) * 100}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex-1 flex items-center gap-2">
                        <div className="flex-1 h-1 rounded-full bg-secondary overflow-hidden">
                          <div
                            className="h-full rounded-full bg-sky-500"
                            style={{ width: `${(bVal / 10) * 100}%` }}
                          />
                        </div>
                        <span className="w-4 text-right tabular-nums text-foreground">{bVal}</span>
                      </div>
                      <span className={`w-6 text-right tabular-nums ${diff > 0 ? "text-emerald-400" : diff < 0 ? "text-red-400" : "text-muted-foreground"}`}>
                        {diff > 0 ? `+${diff}` : diff === 0 ? "—" : `${diff}`}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-lg border border-border p-3">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-2">
                  Why {companyB.shortName || companyB.name}
                </p>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {topReasonsB.map((r) => (
                    <span key={r} className="inline-flex items-center rounded-full bg-accent px-2 py-0.5 text-[10px] font-medium text-accent-foreground">
                      {r}
                    </span>
                  ))}
                </div>
                <p className="text-xs text-foreground/80 leading-relaxed">{explanation}</p>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
