import { motion } from "framer-motion";
import { Trophy, TrendingUp, Award } from "lucide-react";
import { CompanyLogo } from "@/components/CompanyLogo";
import { useTilt } from "@/hooks/useTilt";
import type { SmartRecommendation as SmartRecType } from "@/lib/companyComparator";

interface Props {
  nameA: string;
  nameB: string;
  logoA: string;
  logoB: string;
  recommendation: SmartRecType;
}

export function SmartRecommendation({ nameA, nameB, logoA, logoB, recommendation }: Props) {
  const tilt = useTilt(3, 1.01);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35 }}
      className="rounded-xl border border-primary/30 bg-gradient-to-br from-primary/5 to-primary/10 p-6 relative overflow-hidden"
      style={tilt.style}
      {...tilt.handlers}
    >
      <div className="flex items-center gap-2 mb-4">
        <Trophy className="h-5 w-5 text-primary" />
        <p className="text-xs font-bold uppercase tracking-widest text-primary">Smart Recommendation</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-6 items-center">
        {/* Company A score */}
        <div className="text-center">
          <CompanyLogo name={nameA} fallbackUrl={logoA} size={48} />
          <p className="text-sm font-semibold text-foreground mt-2">{nameA}</p>
          <p className="text-2xl font-bold text-primary tabular-nums mt-1">{recommendation.overallScoreA}/100</p>
        </div>

        {/* Winner badge */}
        <div className="text-center">
          <div className="flex flex-col items-center gap-2">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/20 border-2 border-primary">
              <Trophy className="h-7 w-7 text-primary" />
            </div>
            <p className="text-sm font-bold text-foreground">
              {recommendation.winner === "tie" ? "Tie" : recommendation.winnerName}
            </p>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-400/10 px-3 py-1 text-[10px] font-semibold text-emerald-400 border border-emerald-400/20">
              <TrendingUp className="h-3 w-3" /> {recommendation.confidence}% Confidence
            </span>
            <p className="text-[9px] text-muted-foreground">Overall Winner</p>
          </div>
        </div>

        {/* Company B score */}
        <div className="text-center">
          <CompanyLogo name={nameB} fallbackUrl={logoB} size={48} />
          <p className="text-sm font-semibold text-foreground mt-2">{nameB}</p>
          <p className="text-2xl font-bold text-blue-400 tabular-nums mt-1">{recommendation.overallScoreB}/100</p>
        </div>
      </div>

      {/* Reasons */}
      {recommendation.reasons.length > 0 && (
        <div className="mt-5 rounded-lg bg-background/50 p-4">
          <div className="flex items-center gap-1.5 mb-2">
            <Award className="h-3.5 w-3.5 text-primary" />
            <p className="text-[10px] font-semibold uppercase tracking-wider text-foreground">Because</p>
          </div>
          <ul className="space-y-1">
            {recommendation.reasons.map((r, i) => (
              <li key={i} className="flex items-start gap-1.5">
                <span className="text-primary mt-0.5">•</span>
                <span className="text-[11px] text-muted-foreground">{r}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </motion.div>
  );
}
