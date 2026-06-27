import type { MatchPrediction } from "@/lib/types";

export function ExplainabilityPanel({ prediction }: { prediction: MatchPrediction }) {
  const strongestSignals = [...prediction.features]
    .sort((left, right) => Math.abs(right.value) - Math.abs(left.value))
    .slice(0, 3);

  return (
    <details className="mt-6 rounded-[24px] border border-white/10 bg-ink/30 p-5">
      <summary className="cursor-pointer list-none">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-white">Why the model likes this outcome</p>
            <p className="mt-1 text-sm text-mist/70">
              Top signals: {strongestSignals.map((feature) => feature.label).join(", ")}
            </p>
          </div>
          <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.2em] text-mist/75">
            Open details
          </span>
        </div>
      </summary>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {prediction.features.map((feature) => (
          <div key={feature.label} className="rounded-2xl bg-white/5 p-3">
            <p className="text-sm text-mist/80">{feature.label}</p>
            <p className="mt-2 text-lg font-semibold">
              {feature.direction === "neutral"
                ? "Neutral"
                : feature.direction === "home"
                  ? prediction.homeTeam.name
                  : prediction.awayTeam.name}
            </p>
            <p className="mt-1 text-sm text-mist/65">
              {Math.abs(feature.value).toFixed(2)} impact units
            </p>
          </div>
        ))}
      </div>
    </details>
  );
}
