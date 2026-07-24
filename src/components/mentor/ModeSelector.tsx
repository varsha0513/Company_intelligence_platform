import type { MentorMode } from "@/lib/aiMentor";
import { MessageSquare, Mic, FileText, Code, Compass } from "lucide-react";

const MODES: { key: MentorMode; label: string; icon: any }[] = [
  { key: "general", label: "General", icon: MessageSquare },
  { key: "interview", label: "Interview", icon: Mic },
  { key: "resume", label: "Resume", icon: FileText },
  { key: "skills", label: "Skills", icon: Code },
  { key: "career", label: "Career", icon: Compass },
];

interface Props {
  mode: MentorMode;
  onChange: (mode: MentorMode) => void;
}

export function ModeSelector({ mode, onChange }: Props) {
  return (
    <div className="flex gap-1 px-4 py-2 border-b border-border overflow-x-auto">
      {MODES.map((m) => {
        const Icon = m.icon;
        const active = mode === m.key;
        return (
          <button
            key={m.key}
            onClick={() => onChange(m.key)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition-all ${
              active
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {m.label}
          </button>
        );
      })}
    </div>
  );
}
