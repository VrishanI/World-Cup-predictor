"use client";

import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function ProbabilityBarChart({
  homeLabel,
  drawLabel,
  awayLabel,
  homeValue,
  drawValue,
  awayValue
}: {
  homeLabel: string;
  drawLabel: string;
  awayLabel: string;
  homeValue: number;
  drawValue: number;
  awayValue: number;
}) {
  const data = [
    { name: homeLabel, probability: Number((homeValue * 100).toFixed(1)) },
    { name: drawLabel, probability: Number((drawValue * 100).toFixed(1)) },
    { name: awayLabel, probability: Number((awayValue * 100).toFixed(1)) }
  ];

  return (
    <div className="glass h-80 rounded-[28px] p-5 shadow-card">
      <p className="mb-4 text-sm font-semibold text-white">Win / draw / loss probabilities</p>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <XAxis dataKey="name" tick={{ fill: "#d6e1f5", fontSize: 12 }} />
          <YAxis tick={{ fill: "#d6e1f5", fontSize: 12 }} unit="%" />
          <Tooltip
            contentStyle={{
              background: "#08111f",
              border: "1px solid rgba(214,225,245,0.16)",
              borderRadius: "16px"
            }}
          />
          <Bar dataKey="probability" fill="#4fd1c5" radius={[10, 10, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
