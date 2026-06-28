import { MatchCard } from "@/components/match-card";
import { PredictionHistoryTable } from "@/components/prediction-history-table";
import { SectionHeading } from "@/components/section-heading";
import { getMatchCenter } from "@/lib/match-center";
import { formatDecimal, formatPct } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function MatchesPage() {
  const matchCenter = await getMatchCenter();
  const completedToday = matchCenter.completed.filter(
    (prediction) => prediction.fixture.date === matchCenter.todayKey
  );
  const earlierCompleted = matchCenter.completed.filter(
    (prediction) => prediction.fixture.date < matchCenter.todayKey
  );
  const laterToday = matchCenter.upcoming.filter(
    (prediction) => prediction.fixture.date === matchCenter.todayKey
  );
  const tomorrow = matchCenter.upcoming.filter(
    (prediction) => prediction.fixture.date === matchCenter.tomorrowKey
  );
  const visibleToday = matchCenter.live.length + laterToday.length + completedToday.length;
  const liveOrUpcomingToday = [...matchCenter.live, ...laterToday].filter(
    (prediction, index, allPredictions) =>
      allPredictions.findIndex((candidate) => candidate.fixture.id === prediction.fixture.id) ===
      index
  );

  function MatchGrid({ items }: { items: typeof completedToday }) {
    if (items.length === 0) {
      return (
        <div className="glass rounded-[24px] p-6 text-sm leading-7 text-mist/75 shadow-card">
          No matches in this section right now.
        </div>
      );
    }

    return (
      <div className="grid gap-6 xl:grid-cols-2">
        {items.map((prediction) => (
          <MatchCard key={prediction.fixture.id} prediction={prediction} />
        ))}
      </div>
    );
  }

  return (
    <main className="space-y-10">
      <SectionHeading
        eyebrow="Matches"
        title="Current World Cup match center"
        description="Clean, date-aware match tracking with one clear model pick per game, simple probability splits, and optional deeper details when you want them."
      />
      <section className="section-grid items-start">
        <div className="glass rounded-[28px] p-6 shadow-card lg:col-span-8">
          <p className="text-xs uppercase tracking-[0.24em] text-cyan">Today at a glance</p>
          <h3 className="mt-3 font-display text-3xl font-semibold text-white">
            {matchCenter.todayLabel}
          </h3>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-mist/75">
            The top row shows what finished today, what is still live or about to kick off, and
            how often the model has been right so far.
          </p>
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            <div className="rounded-3xl bg-white/5 p-4">
              <p className="text-sm text-mist/65">Visible today</p>
              <p className="mt-2 text-3xl font-semibold">{visibleToday}</p>
            </div>
            <div className="rounded-3xl bg-white/5 p-4">
              <p className="text-sm text-mist/65">Finished today</p>
              <p className="mt-2 text-3xl font-semibold">{completedToday.length}</p>
            </div>
            <div className="rounded-3xl bg-white/5 p-4">
              <p className="text-sm text-mist/65">Still live / upcoming</p>
              <p className="mt-2 text-3xl font-semibold">
                {matchCenter.live.length + laterToday.length}
              </p>
            </div>
          </div>
        </div>
        <div className="glass rounded-[28px] p-6 shadow-card lg:col-span-4">
          <p className="text-xs uppercase tracking-[0.24em] text-cyan">Model scorecard</p>
          <div className="mt-5 space-y-4">
            <div className="flex items-end justify-between border-b border-white/10 pb-3">
              <p className="text-sm text-mist/70">Accuracy so far</p>
              <p className="text-4xl font-semibold">{formatPct(matchCenter.accuracy)}</p>
            </div>
            <div className="flex justify-between text-sm text-mist/75">
              <span>Brier score</span>
              <span>
                {matchCenter.brierScore === null ? "Pending" : formatDecimal(matchCenter.brierScore)}
              </span>
            </div>
            <div className="flex justify-between text-sm text-mist/75">
              <span>Log loss</span>
              <span>{matchCenter.logLoss === null ? "Pending" : formatDecimal(matchCenter.logLoss)}</span>
            </div>
            <div className="flex justify-between text-sm text-mist/75">
              <span>Correct picks</span>
              <span>{matchCenter.correctCount}</span>
            </div>
            <div className="flex justify-between text-sm text-mist/75">
              <span>Graded picks</span>
              <span>{matchCenter.gradedCount}</span>
            </div>
            <div className="flex justify-between text-sm text-mist/75">
              <span>Last updated</span>
              <span className="max-w-[160px] text-right">{matchCenter.lastUpdated}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-6">
        <SectionHeading
          eyebrow="Finished today"
          title={`${matchCenter.todayLabel} results`}
          description="These fixtures are rechecked on each page load so finished matches can move automatically into the graded bucket when the source updates."
        />
        <MatchGrid items={completedToday} />
      </section>

      <section className="space-y-6">
        <SectionHeading
          eyebrow={matchCenter.live.length > 0 ? "Live now" : "Still to play"}
          title={
            matchCenter.live.length > 0
              ? `Matches underway on ${matchCenter.todayLabel}`
              : `Remaining matches on ${matchCenter.todayLabel}`
          }
          description="If a kickoff has passed but a final score is not available yet, the site marks the match as live instead of leaving it frozen as upcoming."
        />
        <MatchGrid items={liveOrUpcomingToday} />
      </section>

      <section className="space-y-6">
        <SectionHeading
          eyebrow="Next up"
          title={`${matchCenter.tomorrowLabel} fixtures`}
          description="Tomorrow's slate is calculated relative to the current date now, so the page doesn't get stuck on yesterday's headings."
        />
        <MatchGrid items={tomorrow} />
      </section>

      <section className="space-y-6">
        <SectionHeading
          eyebrow="Prediction history"
          title="Pre-kickoff forecast log"
          description="This table stores the model's forecast before kickoff, then resolves the entry when final results arrive. That keeps the evaluation honest instead of grading only today's live view."
        />
        <PredictionHistoryTable entries={matchCenter.predictionHistory} />
      </section>

      <section className="space-y-6">
        <SectionHeading
          eyebrow="Recent finished matches"
          title="Previously graded results"
          description="Completed matches from earlier days stay visible below so the site keeps a running scorecard of model performance over time."
        />
        <MatchGrid items={earlierCompleted} />
      </section>
    </main>
  );
}
