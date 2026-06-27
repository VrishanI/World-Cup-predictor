import { BracketView } from "@/components/bracket-view";
import { LeaderboardChart } from "@/components/charts/leaderboard-chart";
import { SimulationDistributionChart } from "@/components/charts/simulation-distribution-chart";
import { SectionHeading } from "@/components/section-heading";
import { TeamRoundTable } from "@/components/team-round-table";
import { getTournamentSimulation } from "@/lib/forecast-service";

export default function SimulatorPage() {
  const simulation = getTournamentSimulation();
  const leaderboard = simulation.teams.slice(0, 12).map((row) => ({
    team: row.team.name,
    probability: Number((row.champion * 100).toFixed(1))
  }));
  const distribution = [
    {
      stage: "Advance",
      averageProbability:
        Number(
          (
            (simulation.teams.reduce((sum, team) => sum + team.advanceGroup, 0) /
              simulation.teams.length) *
            100
          ).toFixed(1)
        )
    },
    {
      stage: "R32",
      averageProbability:
        Number(
          (
            (simulation.teams.reduce((sum, team) => sum + team.roundOf32, 0) /
              simulation.teams.length) *
            100
          ).toFixed(1)
        )
    },
    {
      stage: "R16",
      averageProbability:
        Number(
          (
            (simulation.teams.reduce((sum, team) => sum + team.roundOf16, 0) /
              simulation.teams.length) *
            100
          ).toFixed(1)
        )
    },
    {
      stage: "QF",
      averageProbability:
        Number(
          (
            (simulation.teams.reduce((sum, team) => sum + team.quarterfinal, 0) /
              simulation.teams.length) *
            100
          ).toFixed(1)
        )
    },
    {
      stage: "SF",
      averageProbability:
        Number(
          (
            (simulation.teams.reduce((sum, team) => sum + team.semifinal, 0) /
              simulation.teams.length) *
            100
          ).toFixed(1)
        )
    },
    {
      stage: "Final",
      averageProbability:
        Number(
          (
            (simulation.teams.reduce((sum, team) => sum + team.final, 0) /
              simulation.teams.length) *
            100
          ).toFixed(1)
        )
    },
    {
      stage: "Champion",
      averageProbability:
        Number(
          (
            (simulation.teams.reduce((sum, team) => sum + team.champion, 0) /
              simulation.teams.length) *
            100
          ).toFixed(1)
        )
    }
  ];

  return (
    <main className="space-y-10">
      <SectionHeading
        eyebrow="Simulator"
        title="Monte Carlo tournament engine"
        description="The simulator runs 10,000 expanded World Cup trials, recomputes every group stage and knockout result from the same probabilistic model, and aggregates each team’s advancement odds."
      />
      <div className="section-grid">
        <div className="lg:col-span-7">
          <LeaderboardChart data={leaderboard} />
        </div>
        <div className="lg:col-span-5">
          <SimulationDistributionChart data={distribution} />
        </div>
      </div>
      <TeamRoundTable rows={simulation.teams} />
      <div>
        <SectionHeading
          eyebrow="Bracket view"
          title="Sample knockout path"
          description="This bracket is drawn from one representative simulation run so the UI can explain how the tournament tree evolves from the probabilistic engine."
        />
        <BracketView matches={simulation.sampleBracket} />
      </div>
    </main>
  );
}
