import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useMemo } from "react";
import { ATTRIBUTES } from "@/lib/decisionMatrix";

interface Props {
  scoresA: Record<string, number>;
  labelA: string;
  scoresB?: Record<string, number>;
  labelB?: string;
}

const RADAR_KEYS = ["learning", "salary", "brand", "workLife", "remote", "careerGrowth", "tech", "innovation", "benefits", "stability"];

export function AttributeRadar({ scoresA, labelA, scoresB, labelB }: Props) {
  const data = useMemo(() => {
    return RADAR_KEYS.map((key) => {
      const attr = ATTRIBUTES.find((a) => a.key === key);
      return {
        attribute: attr?.label ?? key,
        [labelA]: scoresA[key] ?? 5,
        ...(scoresB && labelB ? { [labelB]: scoresB[key] ?? 5 } : {}),
      };
    });
  }, [scoresA, labelA, scoresB, labelB]);

  return (
    <div className="w-full h-72">
      <ResponsiveContainer>
        <RadarChart data={data} cx="50%" cy="50%" outerRadius="65%">
          <PolarGrid stroke="var(--color-border)" />
          <PolarAngleAxis
            dataKey="attribute"
            tick={{ fontSize: 9, fill: "var(--color-muted-foreground)" }}
          />
          <PolarRadiusAxis
            domain={[0, 10]}
            tickCount={6}
            tick={{ fontSize: 8, fill: "var(--color-muted-foreground)" }}
          />
          <Radar
            name={labelA}
            dataKey={labelA}
            stroke="var(--color-primary)"
            fill="var(--color-primary)"
            fillOpacity={0.15}
          />
          {scoresB && labelB && (
            <Radar
              name={labelB}
              dataKey={labelB}
              stroke="#38BDF8"
              fill="#38BDF8"
              fillOpacity={0.1}
            />
          )}
          <Legend
            wrapperStyle={{ fontSize: 10, color: "var(--color-foreground)" }}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
