import fs from "node:fs/promises";
import path from "node:path";
import type {
  EvaluatedMatchPrediction,
  MatchOutcome,
  ModelMetrics,
  PredictionHistoryEntry
} from "@/lib/types";

const HISTORY_PATH = path.join(process.cwd(), "data", "prediction-history.json");

function actualProbability(prediction: PredictionHistoryEntry) {
  if (prediction.actualOutcome === "home") return prediction.probabilities.homeWin;
  if (prediction.actualOutcome === "away") return prediction.probabilities.awayWin;
  if (prediction.actualOutcome === "draw") return prediction.probabilities.draw;
  return null;
}

function toOneHot(outcome: MatchOutcome) {
  return {
    home: outcome === "home" ? 1 : 0,
    draw: outcome === "draw" ? 1 : 0,
    away: outcome === "away" ? 1 : 0
  };
}

async function readHistoryFile() {
  try {
    const content = await fs.readFile(HISTORY_PATH, "utf8");
    return JSON.parse(content) as PredictionHistoryEntry[];
  } catch {
    return [];
  }
}

async function writeHistoryFile(entries: PredictionHistoryEntry[]) {
  await fs.writeFile(HISTORY_PATH, `${JSON.stringify(entries, null, 2)}\n`, "utf8");
}

function toHistoryEntry(prediction: EvaluatedMatchPrediction): PredictionHistoryEntry {
  return {
    fixtureId: prediction.fixture.id,
    loggedAt: new Date().toISOString(),
    kickoff: prediction.fixture.kickoff,
    stage: prediction.fixture.stage,
    group: prediction.fixture.group,
    homeTeam: prediction.homeTeam.name,
    awayTeam: prediction.awayTeam.name,
    venue: prediction.fixture.venue,
    probabilities: prediction.probabilities,
    expectedGoals: prediction.expectedGoals,
    predictedOutcome: prediction.predictedOutcome,
    confidence: prediction.confidence,
    confidenceScore: prediction.confidenceScore,
    verdict: "pending"
  };
}

export async function syncPredictionHistory(predictions: EvaluatedMatchPrediction[]) {
  const history = await readHistoryFile();
  const historyByFixtureId = new Map(history.map((entry) => [entry.fixtureId, entry]));
  let didChange = false;

  for (const prediction of predictions) {
    const existing = historyByFixtureId.get(prediction.fixture.id);
    const kickoffMs = prediction.fixture.kickoff ? new Date(prediction.fixture.kickoff).getTime() : NaN;
    const shouldLog =
      !existing &&
      (Number.isNaN(kickoffMs) || Date.now() <= kickoffMs) &&
      prediction.fixture.status !== "completed";

    if (shouldLog) {
      const created = toHistoryEntry(prediction);
      historyByFixtureId.set(created.fixtureId, created);
      didChange = true;
      continue;
    }

    if (
      existing &&
      prediction.fixture.status === "completed" &&
      typeof prediction.fixture.actualHomeGoals === "number" &&
      typeof prediction.fixture.actualAwayGoals === "number" &&
      existing.verdict === "pending"
    ) {
      existing.actualHomeGoals = prediction.fixture.actualHomeGoals;
      existing.actualAwayGoals = prediction.fixture.actualAwayGoals;
      existing.actualOutcome = prediction.actualOutcome;
      existing.resolvedAt = new Date().toISOString();
      existing.verdict = prediction.verdict;
      didChange = true;
    }
  }

  const entries = [...historyByFixtureId.values()].sort((left, right) => {
    const leftTime = left.kickoff ?? left.loggedAt;
    const rightTime = right.kickoff ?? right.loggedAt;
    return rightTime.localeCompare(leftTime);
  });

  if (didChange) {
    await writeHistoryFile(entries);
  }

  return entries;
}

export function calculateModelMetrics(entries: PredictionHistoryEntry[]): ModelMetrics {
  const graded = entries.filter((entry) => entry.verdict !== "pending" && entry.actualOutcome);
  const correctCount = graded.filter((entry) => entry.verdict === "correct").length;

  if (graded.length === 0) {
    return {
      gradedCount: 0,
      correctCount: 0,
      accuracy: 0,
      brierScore: null,
      logLoss: null
    };
  }

  const brierScore =
    graded.reduce((sum, entry) => {
      const actual = toOneHot(entry.actualOutcome!);
      return (
        sum +
        (entry.probabilities.homeWin - actual.home) ** 2 +
        (entry.probabilities.draw - actual.draw) ** 2 +
        (entry.probabilities.awayWin - actual.away) ** 2
      );
    }, 0) /
    graded.length;

  const logLoss =
    graded.reduce((sum, entry) => {
      const prob = Math.max(actualProbability(entry) ?? 1e-6, 1e-6);
      return sum - Math.log(prob);
    }, 0) / graded.length;

  return {
    gradedCount: graded.length,
    correctCount,
    accuracy: correctCount / graded.length,
    brierScore,
    logLoss
  };
}
