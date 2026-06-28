import type { PredictionHistoryEntry } from "@/lib/types";
import { formatDecimal, formatPct } from "@/lib/utils";

export function PredictionHistoryTable({
  entries
}: {
  entries: PredictionHistoryEntry[];
}) {
  if (entries.length === 0) {
    return (
      <div className="glass rounded-[24px] p-6 text-sm leading-7 text-mist/75 shadow-card">
        No prediction history has been logged yet. Upcoming matches will be captured automatically
        before kickoff once the site sees them.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-[28px] border border-white/10 bg-white/5">
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-white/10 text-mist/70">
          <tr>
            <th className="px-4 py-4">Match</th>
            <th className="px-4 py-4">Logged</th>
            <th className="px-4 py-4">Model pick</th>
            <th className="px-4 py-4">Probabilities</th>
            <th className="px-4 py-4">xG</th>
            <th className="px-4 py-4">Result</th>
            <th className="px-4 py-4">Verdict</th>
          </tr>
        </thead>
        <tbody>
          {entries.slice(0, 16).map((entry) => (
            <tr key={entry.fixtureId} className="border-b border-white/5 align-top">
              <td className="px-4 py-4">
                <p className="font-medium text-white">
                  {entry.homeTeam} vs {entry.awayTeam}
                </p>
                <p className="mt-1 text-xs uppercase tracking-[0.18em] text-mist/60">
                  {entry.stage}
                  {entry.group ? ` • Group ${entry.group}` : ""}
                </p>
              </td>
              <td className="px-4 py-4 text-mist/75">
                {new Date(entry.loggedAt).toLocaleString("en-US", {
                  dateStyle: "medium",
                  timeStyle: "short"
                })}
              </td>
              <td className="px-4 py-4">
                <p className="font-medium text-white">{entry.predictedOutcome}</p>
                <p className="mt-1 text-xs text-mist/65">{entry.confidence} confidence</p>
              </td>
              <td className="px-4 py-4 text-mist/75">
                <p>H {formatPct(entry.probabilities.homeWin)}</p>
                <p>D {formatPct(entry.probabilities.draw)}</p>
                <p>A {formatPct(entry.probabilities.awayWin)}</p>
              </td>
              <td className="px-4 py-4 text-mist/75">
                {formatDecimal(entry.expectedGoals.home)} - {formatDecimal(entry.expectedGoals.away)}
              </td>
              <td className="px-4 py-4 text-mist/75">
                {typeof entry.actualHomeGoals === "number" && typeof entry.actualAwayGoals === "number"
                  ? `${entry.actualHomeGoals}-${entry.actualAwayGoals}`
                  : "Pending"}
              </td>
              <td className="px-4 py-4">
                <span
                  className={
                    entry.verdict === "correct"
                      ? "rounded-full border border-cyan/30 bg-cyan/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-cyan"
                      : entry.verdict === "incorrect"
                        ? "rounded-full border border-coral/30 bg-coral/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-coral"
                        : "rounded-full border border-sand/30 bg-sand/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-sand"
                  }
                >
                  {entry.verdict}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
