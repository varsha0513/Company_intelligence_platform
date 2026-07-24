interface Props {
  questions: string[];
  onSelect: (q: string) => void;
}

export function RecommendedQuestions({ questions, onSelect }: Props) {
  if (questions.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-1.5 px-4 py-3 border-t border-border">
      {questions.map((q) => (
        <button
          key={q}
          onClick={() => onSelect(q)}
          className="rounded-full border border-border bg-card px-3 py-1 text-[11px] font-medium text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors whitespace-nowrap"
        >
          {q}
        </button>
      ))}
    </div>
  );
}
