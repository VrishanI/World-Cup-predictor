import type { EvaluatedMatchPrediction } from "@/lib/types";
import { formatDecimal, formatPct } from "@/lib/utils";
import { ExplainabilityPanel } from "@/components/explainability-panel";
import { ModelVerdictBadge } from "@/components/model-verdict-badge";

function formatOutcome(prediction: EvaluatedMatchPrediction) {
  if (prediction.predictedOutcome === "home") return `${prediction.homeTeam.name} win`;
  if (prediction.predictedOutcome === "away") return `${prediction.awayTeam.name} win`;
  return "Draw";
}

function leadingProbability(prediction: EvaluatedMatchPrediction) {
  if (prediction.predictedOutcome === "home") return prediction.probabilities.homeWin;
  if (prediction.predictedOutcome === "away") return prediction.probabilities.awayWin;
  return prediction.probabilities.draw;
}

function outcomeTone(prediction: EvaluatedMatchPrediction) {
  if (prediction.predictedOutcome === "draw") return "text-sand";
  return "text-cyan";
}

export function MatchCard({ prediction }: { prediction: EvaluatedMatchPrediction }) {
  const homeWidth = `${(prediction.probabilities.homeWin * 100).toFixed(1)}%`;
  const drawWidth = `${(prediction.probabilities.draw * 100).toFixed(1)}%`;
  const awayWidth = `${(prediction.probabilities.awayWin * 100).toFixed(1)}%`;
  const currentStatus =
    prediction.fixture.status === "live"
      ? "Live"
      : prediction.fixture.status === "completed"
        ? "Final"
        : "Upcoming";

  return (
    <article className="glass rounded-[28px] p-6 shadow-card">
      <div className="flex flex-col gap-5 border-b border-white/10 pb-5 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-cyan">
            {prediction.fixture.stage}
            {prediction.fixture.group ? ` • Group ${prediction.fixture.group}` : ""} •{" "}
            {prediction.fixture.date}
          </p>
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
              <span className="text-lg font-semibold text-white">{prediction.homeTeam.name}</span>
              <span className="text-sm text-mist/70">Home</span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3">
              <span className="text-lg font-semibold text-white">{prediction.awayTeam.name}</span>
              <span className="text-sm text-mist/70">Away</span>
            </div>
          </div>
          <p className="mt-3 text-sm text-mist/70">{prediction.fixture.venue}</p>
        </div>
        <div className="glass rounded-[24px] p-5 lg:w-[360px]">
          <div className="flex flex-wrap items-center gap-2">
            <ModelVerdictBadge prediction={prediction} />
            <span className="stat-chip">{currentStatus}</span>
            <span className="stat-chip">Confidence {prediction.confidence}</span>
          </div>
          <p className="mt-4 text-sm uppercase tracking-[0.18em] text-mist/65">Model pick</p>
          <p className={`mt-2 font-display text-3xl font-semibold ${outcomeTone(prediction)}`}>
            {formatOutcome(prediction)}
          </p>
          <p className="mt-2 text-sm text-mist/72">
            Lead probability {formatPct(leadingProbability(prediction))}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white/5 p-3">
              <p className="text-xs uppercase tracking-[0.16em] text-mist/65">Expected score</p>
              <p className="mt-2 text-lg font-semibold">
                {formatDecimal(prediction.expectedGoals.home)} - {formatDecimal(prediction.expectedGoals.away)}
              </p>
            </div>
            <div className="rounded-2xl bg-white/5 p-3">
              <p className="text-xs uppercase tracking-[0.16em] text-mist/65">
                {prediction.fixture.status === "completed" ? "Final score" : "Most likely score"}
              </p>
              <p className="mt-2 text-lg font-semibold">
                {prediction.fixture.status === "completed" &&
                typeof prediction.fixture.actualHomeGoals === "number" &&
                typeof prediction.fixture.actualAwayGoals === "number"
                  ? `${prediction.fixture.actualHomeGoals}-${prediction.fixture.actualAwayGoals}`
                  : `${prediction.mostLikelyScore.home}-${prediction.mostLikelyScore.away}`}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <div className="mb-3 flex items-center justify-between text-sm text-mist/75">
            <p>Win probability split</p>
            <p>
              {prediction.homeTeam.name} / Draw / {prediction.awayTeam.name}
            </p>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-white/10">
            <div className="flex h-full">
              <div className="bg-cyan" style={{ width: homeWidth }} />
              <div className="bg-sand" style={{ width: drawWidth }} />
              <div className="bg-coral" style={{ width: awayWidth }} />
            </div>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <div className="rounded-2xl border border-cyan/15 bg-cyan/8 p-4">
            <p className="text-sm text-mist/70">{prediction.homeTeam.name}</p>
            <p className="mt-2 text-2xl font-semibold text-white">{formatPct(prediction.probabilities.homeWin)}</p>
          </div>
          <div className="rounded-2xl border border-sand/15 bg-sand/8 p-4">
            <p className="text-sm text-mist/70">Draw</p>
            <p className="mt-2 text-2xl font-semibold text-white">{formatPct(prediction.probabilities.draw)}</p>
          </div>
          <div className="rounded-2xl border border-coral/15 bg-coral/8 p-4">
            <p className="text-sm text-mist/70">{prediction.awayTeam.name}</p>
            <p className="mt-2 text-2xl font-semibold text-white">{formatPct(prediction.probabilities.awayWin)}</p>
          </div>
        </div>
      </div>

      <div className="mt-5 rounded-[22px] bg-white/5 px-4 py-4 text-sm leading-7 text-mist/80">
        {prediction.explanation}
      </div>
      <ExplainabilityPanel prediction={prediction} />
    </article>
  );
}
