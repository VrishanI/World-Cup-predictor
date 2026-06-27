import { notFound } from "next/navigation";
import { SectionHeading } from "@/components/section-heading";
import { teamBySlug } from "@/lib/data";
import { getTournamentSimulation } from "@/lib/forecast-service";
import { formatPct } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function TeamPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const team = teamBySlug.get(slug);

  if (!team) {
    notFound();
  }

  const simulation = getTournamentSimulation();
  const row = simulation.teams.find((entry) => entry.team.slug === team.slug);

  if (!row) {
    notFound();
  }

  return (
    <main>
      <SectionHeading
        eyebrow={`Group ${team.group}`}
        title={team.name}
        description={`Profile page for ${team.name}, combining its raw model features with tournament advancement odds from the Monte Carlo simulation.`}
      />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="glass rounded-[28px] p-6 shadow-card lg:col-span-1">
          <div className="space-y-4 text-sm">
            <div>
              <p className="text-mist/65">FIFA rank</p>
              <p className="mt-1 text-3xl font-semibold">{team.fifaRank}</p>
            </div>
            <div>
              <p className="text-mist/65">Elo rating</p>
              <p className="mt-1 text-3xl font-semibold">{team.elo}</p>
            </div>
            <div>
              <p className="text-mist/65">Recent form</p>
              <p className="mt-1 text-3xl font-semibold">{formatPct(team.form)}</p>
            </div>
            <div>
              <p className="text-mist/65">Attack / defense</p>
              <p className="mt-1 text-xl font-semibold">
                {team.attack.toFixed(2)} / {team.defense.toFixed(2)}
              </p>
            </div>
          </div>
        </div>
        <div className="glass rounded-[28px] p-6 shadow-card lg:col-span-2">
          <h2 className="font-display text-2xl font-semibold">Advancement outlook</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {[
              ["Advance from group", row.advanceGroup],
              ["Reach Round of 32", row.roundOf32],
              ["Reach Round of 16", row.roundOf16],
              ["Reach quarterfinal", row.quarterfinal],
              ["Reach semifinal", row.semifinal],
              ["Reach final", row.final],
              ["Win tournament", row.champion]
            ].map(([label, value]) => (
              <div key={label} className="rounded-3xl bg-white/5 p-4">
                <p className="text-sm text-mist/70">{label}</p>
                <p className="mt-2 text-2xl font-semibold">{formatPct(value as number)}</p>
              </div>
            ))}
          </div>
          <p className="mt-5 text-sm leading-7 text-mist/75">
            The model favors teams that combine high Elo, stronger recent form, better attacking
            efficiency, and defensive stability. Regional familiarity and rest days nudge expected
            goals, while FIFA ranking acts as a stabilizing prior.
          </p>
        </div>
      </div>
    </main>
  );
}
