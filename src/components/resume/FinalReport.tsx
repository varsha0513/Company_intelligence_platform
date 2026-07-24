import { useCallback } from "react";
import { motion } from "framer-motion";
import { Download, Printer, FileText, Award, TrendingUp, Target, AlertTriangle, Lightbulb } from "lucide-react";
import type { FinalReport as FinalReportType } from "@/lib/resumeAnalysis";
import { ResumeScore } from "./ResumeScore";
import { ATSCompatibility } from "./ATSCompatibility";
import { PlacementReadiness } from "./PlacementReadiness";
import { CompanyMatch } from "./CompanyMatch";
import { SectionAnalysis } from "./SectionAnalysis";
import { QualityAnalysis } from "./QualityAnalysis";
import { SkillMatch } from "./SkillMatch";
import { RoleMatch } from "./RoleMatch";
import { GapAnalysis } from "./GapAnalysis";
import { CompanySuggestions } from "./CompanySuggestions";
import { KeywordOptimizer } from "./KeywordOptimizer";
import { InterviewReadiness } from "./InterviewReadiness";
import { SuccessPrediction } from "./SuccessPrediction";
import { RecruiterView } from "./RecruiterView";
import { AIFeedback } from "./AIFeedback";
import { CompanyComparison } from "./CompanyComparison";

interface Props {
  report: FinalReportType;
}

export function FinalReport({ report }: Props) {
  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  const handleDownloadPDF = useCallback(() => {
    window.print();
  }, []);

  return (
    <div className="space-y-6">
      {/* Export actions */}
      <div className="flex items-center gap-2 print:hidden">
        <button
          onClick={handleDownloadPDF}
          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground hover:opacity-90"
        >
          <Download className="h-3.5 w-3.5" /> Export PDF
        </button>
        <button
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 rounded-md border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-foreground"
        >
          <Printer className="h-3.5 w-3.5" /> Print
        </button>
      </div>

      {/* Header */}
      <div className="rounded-xl border border-border bg-card p-6 text-center">
        <FileText className="h-8 w-8 text-primary mx-auto mb-2" />
        <h2 className="font-heading text-lg font-semibold text-foreground">Placement Readiness Report</h2>
        <p className="text-xs text-muted-foreground mt-1">
          Comprehensive resume analysis and placement readiness assessment
        </p>
      </div>

      {/* Score summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-border bg-card p-5 text-center">
          <Award className="h-5 w-5 text-primary mx-auto mb-2" />
          <p className="text-2xl font-bold text-foreground tabular-nums">{report.overallScore}/100</p>
          <p className="text-[10px] text-muted-foreground">Overall Resume Score</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 text-center">
          <TrendingUp className="h-5 w-5 text-primary mx-auto mb-2" />
          <p className="text-2xl font-bold text-foreground tabular-nums">{report.successPrediction.probability}%</p>
          <p className="text-[10px] text-muted-foreground">{report.successPrediction.level} Success Probability</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 text-center">
          <Target className="h-5 w-5 text-primary mx-auto mb-2" />
          <p className="text-2xl font-bold text-foreground">{report.placementReadiness.level}</p>
          <p className="text-[10px] text-muted-foreground">Placement Readiness</p>
        </div>
      </div>

      {/* Top strengths / weaknesses / priorities */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-lg border border-emerald-400/20 bg-emerald-400/5 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400 mb-2">Top Strengths</p>
          <ul className="space-y-1">
            {report.topStrengths.map((s, i) => (
              <li key={i} className="text-[11px] text-foreground flex items-start gap-1.5">
                <span className="text-emerald-400 mt-0.5">•</span> {s}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border border-red-400/20 bg-red-400/5 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-red-400 mb-2">Top Weaknesses</p>
          <ul className="space-y-1">
            {report.topWeaknesses.map((s, i) => (
              <li key={i} className="text-[11px] text-foreground flex items-start gap-1.5">
                <span className="text-red-400 mt-0.5">•</span> {s}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-lg border border-amber-400/20 bg-amber-400/5 p-4">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-400 mb-2">Top Priorities</p>
          <ul className="space-y-1">
            {report.topPriorities.map((s, i) => (
              <li key={i} className="text-[11px] text-foreground flex items-start gap-1.5">
                <span className="text-amber-400 mt-0.5">•</span> {s}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Full detailed sections */}
      <SectionAnalysis sections={report.sections} />
      <QualityAnalysis metrics={report.qualityMetrics} />
      <SkillMatch matches={report.skillMatches} />
      <RoleMatch matches={report.roleMatch} />
      <CompanyMatch matches={report.companyMatch} />
      <CompanyComparison comparison={report.companyComparison} />
      <GapAnalysis gaps={report.gapAnalysis} />
      <KeywordOptimizer analysis={report.keywordAnalysis} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <InterviewReadiness readiness={report.interviewReadiness} expanded />
        <SuccessPrediction prediction={report.successPrediction} expanded />
      </div>
      {report.suggestions.length > 0 && (
        <CompanySuggestions suggestions={report.suggestions} companyName="Target Company" />
      )}
      <RecruiterView view={report.recruiterView} />
      <AIFeedback feedback={report.aiFeedback} />
    </div>
  );
}
