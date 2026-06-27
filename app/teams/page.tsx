import Link from "next/link";
import type { Route } from "next";
import { SectionHeading } from "@/components/section-heading";
import { allTeams } from "@/lib/data";
import { getTournamentSimulation } from "@/lib/forecast-service";
import { formatPct } from "@/lib/utils";

export default function TeamsPage() {
  const simulation = getTournamentSimulation();
  const probabilityMap = new Map(simulation.teams.map((row) => [row.team.slug, row]));

  return (
    <main>
      <SectionHeading
        eyebrow="Teams"
        title="Team profiles and tournament odds"
        description="Each team page combines raw strength inputs with its simulated progression profile, making the project easy to demo as both a product and an ML systems portfolio piece."
      />
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {allTeams.map((team) => {
          const simulationRow = probabilityMap.get(team.slug);

          return (
            <Link
              key={team.slug}
              href={`/teams/${team.slug}` as Route}
              className="glass rounded-[28px] p-5 shadow-card transition hover:-translate-y-1"
            >
              <p className="text-sm text-cyan">Group {team.group}</p>
              <h2 className="mt-2 font-display text-2xl font-semibold">{team.name}</h2>
              <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-2xl bg-white/5 p-3">
                  <p className="text-mist/65">Elo</p>
                  <p className="mt-2 text-xl font-semibold">{team.elo}</p>
                </div>
                <div className="rounded-2xl bg-white/5 p-3">
                  <p className="text-mist/65">Champion</p>
                  <p className="mt-2 text-xl font-semibold">
                    {simulationRow ? formatPct(simulationRow.champion) : "N/A"}
                  </p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
