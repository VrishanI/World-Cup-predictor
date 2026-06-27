"use client";

import { Bar, BarChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export function LeaderboardChart({
  data
}: {
  data: Array<{ team: string; probability: number }>;
}) {
  const colors = ["#4fd1c5", "#f2c66d", "#f47c6c", "#8ec5ff", "#72f5a7"];

  return (
    <div className="glass h-[420px] rounded-[28px] p-5 shadow-card">
      <p className="mb-4 text-sm font-semibold text-white">Tournament winner leaderboard</p>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 10, right: 10 }}>
          <XAxis type="number" tick={{ fill: "#d6e1f5", fontSize: 12 }} unit="%" />
          <YAxis
            dataKey="team"
            type="category"
            tick={{ fill: "#d6e1f5", fontSize: 12 }}
            width={110}
          />
          <Tooltip
            contentStyle={{
              background: "#08111f",
              border: "1px solid rgba(214,225,245,0.16)",
              borderRadius: "16px"
            }}
          />
          <Bar dataKey="probability" radius={[0, 12, 12, 0]}>
            {data.map((entry, index) => (
              <Cell key={entry.team} fill={colors[index % colors.length]} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
