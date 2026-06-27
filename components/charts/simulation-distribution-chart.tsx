"use client";

import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function SimulationDistributionChart({
  data
}: {
  data: Array<{ stage: string; averageProbability: number }>;
}) {
  return (
    <div className="glass h-80 rounded-[28px] p-5 shadow-card">
      <p className="mb-4 text-sm font-semibold text-white">Average progression distribution</p>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <XAxis dataKey="stage" tick={{ fill: "#d6e1f5", fontSize: 12 }} />
          <YAxis tick={{ fill: "#d6e1f5", fontSize: 12 }} unit="%" />
          <Tooltip
            contentStyle={{
              background: "#08111f",
              border: "1px solid rgba(214,225,245,0.16)",
              borderRadius: "16px"
            }}
          />
          <Area type="monotone" dataKey="averageProbability" stroke="#f2c66d" fill="#f2c66d55" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
