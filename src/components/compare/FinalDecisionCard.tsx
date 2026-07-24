import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import { Trophy, Save, Check, GraduationCap, HeartHandshake, Cpu, TrendingUp } from "lucide-react";
import { CompanyLogo } from "@/components/CompanyLogo";
import { useTilt } from "@/hooks/useTilt";
import type { FinalDecision } from "@/lib/companyComparator";

interface Props {
  nameA: string;
  nameB: string;
  logoA: string;
  logoB: string;
  decision: FinalDecision;
}

export function FinalDecisionCard({ nameA, nameB, logoA, logoB, decision }: Props) {
  const [saved, setSaved] = useState(false);
  const tilt = useTilt(2, 1.005);

  const handleSave = useCallback(() => {
    const data = {
      type: "company-comparison",
      timestamp: new Date().toISOString(),
      companyA: nameA,
      companyB: nameB,
      winner: decision.winnerName,
      scoreA: decision.overallScoreA,
      scoreB: decision.overallScoreB,
    };
    localStorage.setItem("last-comparison", JSON.stringify(data));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }, [nameA, nameB, decision]);

  const bestOf = (winner: "A" | "B", labelA: string, labelB: string) =>
    winner === "A" ? { name: nameA, color: "text-primary" } : { name: nameB, color: "text-blue-400" };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.2 }}
      className="rounded-xl border-2 border-primary/30 bg-gradient-to-br from-primary/5 to-card p-5 sticky top-4"
      style={tilt.style}
      {...tilt.handlers}
    >
      <div className="flex items-center gap-2 mb-4">
        <Trophy className="h-5 w-5 text-primary" />
        <p className="text-xs font-bold uppercase tracking-widest text-primary">Final Decision</p>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] gap-3 items-center mb-4">
        <div className="text-center">
          <CompanyLogo name={nameA} fallbackUrl={logoA} size={36} />
          <p className="text-[10px] text-muted-foreground mt-1">{nameA}</p>
          <p className={`text-lg font-bold tabular-nums ${decision.winner === "A" ? "text-primary" : "text-muted-foreground"}`}>
            {decision.overallScoreA}/100
          </p>
        </div>
        <div className="text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 mx-auto">
            <Trophy className="h-5 w-5 text-primary" />
          </div>
          <p className="text-[9px] font-semibold text-primary mt-1">Winner</p>
          <p className="text-[10px] font-bold text-foreground">{decision.winnerName}</p>
        </div>
        <div className="text-center">
          <CompanyLogo name={nameB} fallbackUrl={logoB} size={36} />
          <p className="text-[10px] text-muted-foreground mt-1">{nameB}</p>
          <p className={`text-lg font-bold tabular-nums ${decision.winner === "B" ? "text-blue-400" : "text-muted-foreground"}`}>
            {decision.overallScoreB}/100
          </p>
        </div>
      </div>

      <div className="space-y-1.5 mb-4">
        <div className="flex items-center justify-between text-[10px]">
          <span className="flex items-center gap-1"><GraduationCap className="h-3 w-3 text-muted-foreground" /> Best Learning</span>
          <span className={`font-semibold ${bestOf(decision.bestLearning, "", "").color}`}>
            {bestOf(decision.bestLearning, "", "").name}
          </span>
        </div>
        <div className="flex items-center justify-between text-[10px]">
          <span className="flex items-center gap-1"><HeartHandshake className="h-3 w-3 text-muted-foreground" /> Best Work-Life</span>
          <span className={`font-semibold ${bestOf(decision.bestWorkLife, "", "").color}`}>
            {bestOf(decision.bestWorkLife, "", "").name}
          </span>
        </div>
        <div className="flex items-center justify-between text-[10px]">
          <span className="flex items-center gap-1"><Cpu className="h-3 w-3 text-muted-foreground" /> Best Technology</span>
          <span className={`font-semibold ${bestOf(decision.bestTech, "", "").color}`}>
            {bestOf(decision.bestTech, "", "").name}
          </span>
        </div>
        <div className="flex items-center justify-between text-[10px]">
          <span className="flex items-center gap-1"><TrendingUp className="h-3 w-3 text-muted-foreground" /> Best Career Growth</span>
          <span className={`font-semibold ${bestOf(decision.bestCareerGrowth, "", "").color}`}>
            {bestOf(decision.bestCareerGrowth, "", "").name}
          </span>
        </div>
      </div>

      <button
        onClick={handleSave}
        className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
      >
        {saved ? (
          <><Check className="h-3.5 w-3.5" /> Saved!</>
        ) : (
          <><Save className="h-3.5 w-3.5" /> Save Comparison</>
        )}
      </button>
    </motion.div>
  );
}
