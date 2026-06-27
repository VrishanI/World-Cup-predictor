import Link from "next/link";
import { LeaderboardChart } from "@/components/charts/leaderboard-chart";
import { ProbabilityBarChart } from "@/components/charts/probability-bar-chart";
import { MatchCard } from "@/components/match-card";
import { SectionHeading } from "@/components/section-heading";
import { getFeaturedPredictions, getTournamentSimulation } from "@/lib/forecast-service";
import { getMatchCenter } from "@/lib/match-center";
import { formatPct } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const matchCenter = await getMatchCenter();
  const topMatch =
    matchCenter.live[0] ??
    matchCenter.upcoming.find((prediction) => prediction.fixture.date === matchCenter.todayKey) ??
    (await getFeaturedPredictions())[0];
  const simulation = getTournamentSimulation();
  const leaderboard = simulation.teams.slice(0, 8).map((row) => ({
    team: row.team.name,
    probability: Number((row.champion * 100).toFixed(1))
  }));

  return (
    <main className="space-y-14">
      <section className="section-grid items-center">
        <div className="lg:col-span-7">
          <p className="mb-3 text-xs uppercase tracking-[0.28em] text-cyan">
            Full-stack ML portfolio project
          </p>
          <h1 className="max-w-4xl font-display text-5xl font-semibold tracking-tight text-white sm:text-6xl">
            Forecast the World Cup with explainable match probabilities and 10,000-sim tournament runs.
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-mist/80">
            World Cup Forecast Lab combines Elo, FIFA ranking, recent form, attack and defense
            ratings, regional advantage, and Poisson goal modeling into an interactive analytics
            platform built to impress recruiters and expand to future sports.
          </p>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-mist/72">
            The homepage now refreshes against the current World Cup slate on each load, so the
            featured match and match-center copy follow the real date instead of staying pinned to
            an older snapshot.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/matches"
              className="rounded-full bg-cyan px-6 py-3 text-sm font-semibold text-ink transition hover:bg-cyan/90"
            >
              Explore predictions
            </Link>
            <Link
              href="/simulator"
              className="rounded-full border border-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/5"
            >
              Open simulator
            </Link>
          </div>
          <div className="mt-10 flex flex-wrap gap-3">
            <span className="stat-chip">Elo + Poisson model</span>
            <span className="stat-chip">Monte Carlo bracket engine</span>
            <span className="stat-chip">Explainable AI panel</span>
            <span className="stat-chip">Market probability comparison</span>
          </div>
        </div>
        <div className="lg:col-span-5">
          <ProbabilityBarChart
            homeLabel={topMatch.homeTeam.name}
            drawLabel="Draw"
            awayLabel={topMatch.awayTeam.name}
            homeValue={topMatch.probabilities.homeWin}
            drawValue={topMatch.probabilities.draw}
            awayValue={topMatch.probabilities.awayWin}
          />
        </div>
      </section>

      <section>
        <SectionHeading
          eyebrow="Top contenders"
          title="Projected winner board"
          description="Tournament title probability comes from a full 48-team simulation loop with group-stage advancement, a Round of 32, and knockout progression tracking."
        />
        <div className="section-grid">
          <div className="lg:col-span-7">
            <LeaderboardChart data={leaderboard} />
          </div>
          <div className="space-y-4 lg:col-span-5">
            {simulation.teams.slice(0, 5).map((team, index) => (
              <div key={team.team.slug} className="glass rounded-[26px] p-5 shadow-card">
                <p className="text-sm text-mist/70">#{index + 1}</p>
                <p className="mt-1 font-display text-2xl font-semibold">{team.team.name}</p>
                <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-2xl bg-white/5 p-3">
                    <p className="text-mist/65">Champion</p>
                    <p className="mt-2 text-xl font-semibold">{formatPct(team.champion)}</p>
                  </div>
                  <div className="rounded-2xl bg-white/5 p-3">
                    <p className="text-mist/65">Final</p>
                    <p className="mt-2 text-xl font-semibold">{formatPct(team.final)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <SectionHeading
          eyebrow="Featured fixture"
          title="Current match spotlight"
          description="The match cards now track live-window fixtures and grade completed games so the homepage feels more like an active forecast desk than a static portfolio mockup."
        />
        <MatchCard prediction={topMatch} />
      </section>
    </main>
  );
}
