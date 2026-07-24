import { useCallback, useState } from "react";
import * as Slider from "@radix-ui/react-slider";
import { GraduationCap, BadgeDollarSign, Star, HeartHandshake, Globe, TrendingUp, Cpu, Lightbulb, Globe2, Gift, Shield } from "lucide-react";
import type { LucideIcon } from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  GraduationCap, BadgeDollarSign, Star, HeartHandshake, Globe, TrendingUp,
  Cpu, Lightbulb, Globe2, Gift, Shield,
};

interface Props {
  attributeKey: string;
  label: string;
  iconName: string;
  value: number;
  onChange: (key: string, value: number) => void;
}

export function DecisionSlider({ attributeKey, label, iconName, value, onChange }: Props) {
  const [hovered, setHovered] = useState(false);
  const Icon = ICON_MAP[iconName] ?? GraduationCap;
  const handleChange = useCallback(
    (vals: number[]) => onChange(attributeKey, vals[0]),
    [attributeKey, onChange],
  );

  return (
    <div
      className="group"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="flex items-center justify-between mb-1.5">
        <label className="flex items-center gap-2 text-xs font-medium text-foreground">
          <Icon className="h-3.5 w-3.5 text-muted-foreground" />
          {label}
        </label>
        <span className="text-xs font-semibold text-foreground tabular-nums w-5 text-right">
          {value}
        </span>
      </div>
      <Slider.Root
        value={[value]}
        min={0}
        max={10}
        step={1}
        onValueChange={handleChange}
        className="relative flex h-4 w-full touch-none items-center"
      >
        <Slider.Track className="relative h-1.5 w-full grow rounded-full bg-secondary">
          <Slider.Range className="absolute h-full rounded-full bg-primary" />
        </Slider.Track>
        <Slider.Thumb
          className="block h-4 w-4 rounded-full border border-primary/30 bg-card shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 hover:border-primary"
          style={hovered ? { boxShadow: "0 0 14px rgba(245,166,35,0.5)", borderColor: "#F5A623" } : undefined}
        />
      </Slider.Root>
    </div>
  );
}
