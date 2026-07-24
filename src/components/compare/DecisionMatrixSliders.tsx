import { useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import { SlidersHorizontal, GraduationCap, Star, HeartHandshake, Globe, TrendingUp, Cpu, Lightbulb, Shield } from "lucide-react";
import { ATTRIBUTES } from "@/lib/decisionMatrix";

interface Props {
  nameA: string;
  nameB: string;
  scoresA: Record<string, number>;
  scoresB: Record<string, number>;
  weightedA: number;
  weightedB: number;
  weights: Record<string, number>;
  onWeightChange: (weights: Record<string, number>) => void;
}

const iconMap: Record<string, React.ElementType> = {
  GraduationCap, Star, HeartHandshake, Globe, TrendingUp, Cpu, Lightbulb, Shield,
};

export function DecisionMatrixSliders({ nameA, nameB, scoresA, scoresB, weightedA, weightedB, weights, onWeightChange }: Props) {
  const handleSlider = useCallback((key: string, value: number) => {
    onWeightChange({ ...weights, [key]: value });
  }, [weights, onWeightChange]);

  const winner = weightedA > weightedB ? "A" : weightedB > weightedA ? "B" : "tie";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-border bg-card p-5"
    >
      <div className="flex items-center gap-2 mb-4">
        <SlidersHorizontal className="h-4 w-4 text-primary" />
        <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
          Decision Matrix — Drag sliders to adjust priorities
        </p>
      </div>

      {/* Weight sliders */}
      <div className="space-y-3 mb-6">
        {ATTRIBUTES.map((attr, i) => {
          const weight = weights[attr.key] ?? 5;
          const scoreA = (scoresA[attr.key] ?? 5) * 10;
          const scoreB = (scoresB[attr.key] ?? 5) * 10;
          const Icon = (iconMap as Record<string, React.ElementType>)[attr.icon] ?? Star;

          return (
            <motion.div
              key={attr.key}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03, duration: 0.15 }}
            >
              <div className="flex items-center gap-2 mb-1">
                <Icon className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                <span className="text-[11px] font-medium text-foreground flex-1">{attr.label}</span>
                <span className="text-[10px] text-primary tabular-nums">{Math.round(scoreA)}%</span>
                <span className="text-[9px] text-muted-foreground">vs</span>
                <span className="text-[10px] text-blue-400 tabular-nums">{Math.round(scoreB)}%</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={weight}
                  onChange={(e) => handleSlider(attr.key, parseInt(e.target.value, 10))}
                  className="flex-1 h-1.5 rounded-full bg-secondary appearance-none cursor-pointer accent-[#F5A623]"
                />
                <span className="text-[9px] text-muted-foreground tabular-nums w-4 text-right">{weight}</span>
              </div>
              <div className="flex gap-2 mt-0.5">
                <div className="h-1 rounded-full bg-secondary flex-1 overflow-hidden">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${scoreA}%` }} />
                </div>
                <div className="h-1 rounded-full bg-secondary flex-1 overflow-hidden">
                  <div className="h-full rounded-full bg-blue-400" style={{ width: `${scoreB}%` }} />
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Score summary */}
      <div className="rounded-xl border border-border bg-secondary/30 p-4">
        <div className="grid grid-cols-[1fr_auto_1fr] gap-4 items-center">
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground">{nameA}</p>
            <p className={`text-2xl font-bold tabular-nums ${winner === "A" ? "text-primary" : "text-muted-foreground"}`}>
              {weightedA}
            </p>
          </div>
          <div className="text-center">
            <p className="text-[10px] font-semibold text-muted-foreground">Weighted Score</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] text-muted-foreground">{nameB}</p>
            <p className={`text-2xl font-bold tabular-nums ${winner === "B" ? "text-blue-400" : "text-muted-foreground"}`}>
              {weightedB}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
