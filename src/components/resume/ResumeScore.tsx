import { motion } from "framer-motion";
import { FileText, Clock, BookOpen, List } from "lucide-react";
import { useTilt } from "@/hooks/useTilt";

interface Props {
  score: number;
  fileName: string;
  uploadTime: string;
  pages: number;
  wordCount: number;
  overview: string;
}

export function ResumeScore({ score, fileName, uploadTime, pages, wordCount, overview }: Props) {
  const circumference = 2 * Math.PI * 50;
  const offset = circumference * (1 - score / 100);
  const tilt = useTilt(2, 1.005);

  const scoreColor =
    score >= 80 ? "stroke-emerald-400" :
    score >= 65 ? "stroke-blue-400" :
    score >= 45 ? "stroke-amber-400" :
    "stroke-red-400";

  const scoreTextColor =
    score >= 80 ? "text-emerald-400" :
    score >= 65 ? "text-blue-400" :
    score >= 45 ? "text-amber-400" :
    "text-red-400";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="rounded-xl border border-border bg-card p-5 relative overflow-hidden"
      style={tilt.style}
      {...tilt.handlers}
    >
      <p className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground mb-4">
        Resume Score
      </p>
      <div className="flex items-center gap-5">
        <div className="relative flex h-28 w-28 items-center justify-center shrink-0">
          <svg className="absolute inset-0 h-full w-full -rotate-90" viewBox="0 0 120 120">
            <circle
              cx="60" cy="60" r="50"
              fill="none"
              stroke="var(--color-secondary)"
              strokeWidth="8"
            />
            <motion.circle
              cx="60" cy="60" r="50"
              fill="none"
              className={scoreColor}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={`${circumference}`}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset: offset }}
              transition={{ duration: 1.2, ease: "easeOut" }}
            />
          </svg>
          <motion.div
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.3 }}
          >
            <span className={`text-2xl font-bold tabular-nums ${scoreTextColor}`}>
              {score}
            </span>
            <span className="block text-[10px] text-muted-foreground">/ 100</span>
          </motion.div>
        </div>
        <div className="flex-1 min-w-0 space-y-2">
          <div className="flex items-center gap-1.5 text-xs text-foreground truncate">
            <FileText className="h-3.5 w-3.5 text-primary shrink-0" />
            <span className="truncate">{fileName}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Clock className="h-3 w-3" />
            <span>{uploadTime}</span>
          </div>
          <div className="flex gap-3 text-[11px] text-muted-foreground">
            <span className="flex items-center gap-1">
              <BookOpen className="h-3 w-3" /> {pages} {pages === 1 ? "page" : "pages"}
            </span>
            <span className="flex items-center gap-1">
              <List className="h-3 w-3" /> {wordCount} words
            </span>
          </div>
          <p className="text-[10px] text-muted-foreground leading-relaxed line-clamp-2">
            {overview}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
