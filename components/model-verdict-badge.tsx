import type { EvaluatedMatchPrediction } from "@/lib/types";

export function ModelVerdictBadge({ prediction }: { prediction: EvaluatedMatchPrediction }) {
  if (prediction.verdict === "pending") {
    return (
      <span className="rounded-full border border-sand/30 bg-sand/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-sand">
        Awaiting result
      </span>
    );
  }

  return prediction.verdict === "correct" ? (
    <span className="rounded-full border border-cyan/30 bg-cyan/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-cyan">
      Model right
    </span>
  ) : (
    <span className="rounded-full border border-coral/30 bg-coral/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-coral">
      Model wrong
    </span>
  );
}
