import type { TeamSimulationResult } from "@/lib/types";
import { formatPct } from "@/lib/utils";

export function TeamRoundTable({
  rows
}: {
  rows: TeamSimulationResult[];
}) {
  return (
    <div className="overflow-x-auto rounded-[28px] border border-white/10 bg-white/5">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-white/10 text-mist/75">
          <tr>
            <th className="px-4 py-4">Team</th>
            <th className="px-4 py-4">Advance</th>
            <th className="px-4 py-4">R32</th>
            <th className="px-4 py-4">R16</th>
            <th className="px-4 py-4">QF</th>
            <th className="px-4 py-4">SF</th>
            <th className="px-4 py-4">Final</th>
            <th className="px-4 py-4">Champion</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.team.slug} className="border-b border-white/5">
              <td className="px-4 py-4 font-medium text-white">{row.team.name}</td>
              <td className="px-4 py-4">{formatPct(row.advanceGroup)}</td>
              <td className="px-4 py-4">{formatPct(row.roundOf32)}</td>
              <td className="px-4 py-4">{formatPct(row.roundOf16)}</td>
              <td className="px-4 py-4">{formatPct(row.quarterfinal)}</td>
              <td className="px-4 py-4">{formatPct(row.semifinal)}</td>
              <td className="px-4 py-4">{formatPct(row.final)}</td>
              <td className="px-4 py-4">{formatPct(row.champion)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
