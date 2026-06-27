import type { BracketMatch } from "@/lib/types";

const rounds = ["Round of 32", "Round of 16", "Quarterfinal", "Semifinal", "Final"];

export function BracketView({ matches }: { matches: BracketMatch[] }) {
  return (
    <div className="overflow-x-auto rounded-[28px] border border-white/10 bg-white/5 p-5">
      <div className="grid min-w-[980px] grid-cols-5 gap-4">
        {rounds.map((round) => (
          <div key={round}>
            <p className="mb-3 text-sm font-semibold text-cyan">{round}</p>
            <div className="space-y-3">
              {matches
                .filter((match) => match.round === round)
                .map((match, index) => (
                  <div key={`${round}-${index}`} className="rounded-3xl bg-ink/40 p-4">
                    <p className="text-sm text-white">
                      {match.homeTeam} vs {match.awayTeam}
                    </p>
                    <p className="mt-2 text-xs uppercase tracking-[0.18em] text-mist/65">
                      Winner {match.winner}
                    </p>
                    <p className="mt-1 text-sm text-mist/80">Score {match.score}</p>
                  </div>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
