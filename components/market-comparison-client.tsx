"use client";

import { useState } from "react";
import type { Fixture } from "@/lib/types";
import { compareMarket } from "@/lib/market";
import { formatPct } from "@/lib/utils";

export function MarketComparisonClient({
  fixtures
}: {
  fixtures: Fixture[];
}) {
  const [fixtureId, setFixtureId] = useState(fixtures[0]?.id ?? "");
  const [homeOdds, setHomeOdds] = useState("2.10");
  const [drawOdds, setDrawOdds] = useState("3.25");
  const [awayOdds, setAwayOdds] = useState("3.60");

  if (fixtures.length === 0) {
    return (
      <div className="glass rounded-[28px] p-6 shadow-card">
        <p className="text-sm leading-7 text-mist/75">
          No upcoming fixtures are available right now. When the live schedule source returns the
          next slate, this comparison tool will populate automatically.
        </p>
      </div>
    );
  }

  const selectedFixture = fixtures.find((fixture) => fixture.id === fixtureId) ?? fixtures[0];

  const comparison = selectedFixture
    ? compareMarket(selectedFixture, Number(homeOdds), Number(drawOdds), Number(awayOdds))
    : null;

  if (!selectedFixture || !comparison) {
    return null;
  }

  return (
    <div className="glass rounded-[28px] p-6 shadow-card">
      <div className="grid gap-4 lg:grid-cols-4">
        <label className="flex flex-col gap-2 text-sm">
          <span className="text-mist/75">Fixture</span>
          <select
            className="rounded-2xl border border-white/10 bg-ink/60 px-4 py-3"
            value={fixtureId}
            onChange={(event) => setFixtureId(event.target.value)}
          >
            {fixtures.map((fixture) => (
              <option key={fixture.id} value={fixture.id}>
                {fixture.homeTeam} vs {fixture.awayTeam}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span className="text-mist/75">Home odds</span>
          <input
            className="rounded-2xl border border-white/10 bg-ink/60 px-4 py-3"
            value={homeOdds}
            onChange={(event) => setHomeOdds(event.target.value)}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span className="text-mist/75">Draw odds</span>
          <input
            className="rounded-2xl border border-white/10 bg-ink/60 px-4 py-3"
            value={drawOdds}
            onChange={(event) => setDrawOdds(event.target.value)}
          />
        </label>
        <label className="flex flex-col gap-2 text-sm">
          <span className="text-mist/75">Away odds</span>
          <input
            className="rounded-2xl border border-white/10 bg-ink/60 px-4 py-3"
            value={awayOdds}
            onChange={(event) => setAwayOdds(event.target.value)}
          />
        </label>
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-3xl bg-white/5 p-5">
          <p className="text-sm text-mist/70">{comparison.prediction.homeTeam.name}</p>
          <p className="mt-2 text-2xl font-semibold">{formatPct(comparison.prediction.probabilities.homeWin)}</p>
          <p className="mt-1 text-sm text-mist/70">Market {formatPct(comparison.market.home)}</p>
          <p className="mt-1 text-sm text-cyan">Edge {formatPct(comparison.edge.home)}</p>
        </div>
        <div className="rounded-3xl bg-white/5 p-5">
          <p className="text-sm text-mist/70">Draw</p>
          <p className="mt-2 text-2xl font-semibold">{formatPct(comparison.prediction.probabilities.draw)}</p>
          <p className="mt-1 text-sm text-mist/70">Market {formatPct(comparison.market.draw)}</p>
          <p className="mt-1 text-sm text-cyan">Edge {formatPct(comparison.edge.draw)}</p>
        </div>
        <div className="rounded-3xl bg-white/5 p-5">
          <p className="text-sm text-mist/70">{comparison.prediction.awayTeam.name}</p>
          <p className="mt-2 text-2xl font-semibold">{formatPct(comparison.prediction.probabilities.awayWin)}</p>
          <p className="mt-1 text-sm text-mist/70">Market {formatPct(comparison.market.away)}</p>
          <p className="mt-1 text-sm text-cyan">Edge {formatPct(comparison.edge.away)}</p>
        </div>
      </div>

      <p className="mt-5 text-sm leading-7 text-mist/75">
        This comparison is for analytics and pricing context only. It does not constitute betting or financial advice.
      </p>
    </div>
  );
}
