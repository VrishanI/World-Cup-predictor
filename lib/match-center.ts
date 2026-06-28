import { unstable_noStore as noStore } from "next/cache";
import { getLiveTournamentFixtures } from "@/lib/live-fixtures";
import { predictMatch } from "@/lib/model";
import { calculateModelMetrics, syncPredictionHistory } from "@/lib/prediction-history";
import type { EvaluatedMatchPrediction, MatchOutcome, MatchPrediction } from "@/lib/types";

function outcomeFromScores(homeGoals: number, awayGoals: number): MatchOutcome {
  if (homeGoals > awayGoals) return "home";
  if (awayGoals > homeGoals) return "away";
  return "draw";
}

function predictedOutcomeFromPrediction(prediction: MatchPrediction): MatchOutcome {
  const { homeWin, draw, awayWin } = prediction.probabilities;
  if (homeWin >= draw && homeWin >= awayWin) return "home";
  if (awayWin >= homeWin && awayWin >= draw) return "away";
  return "draw";
}

export function evaluatePrediction(prediction: MatchPrediction): EvaluatedMatchPrediction {
  const predictedOutcome = predictedOutcomeFromPrediction(prediction);
  const hasFinalScore =
    typeof prediction.fixture.actualHomeGoals === "number" &&
    typeof prediction.fixture.actualAwayGoals === "number";
  const actualOutcome = hasFinalScore
    ? outcomeFromScores(prediction.fixture.actualHomeGoals!, prediction.fixture.actualAwayGoals!)
    : undefined;

  return {
    ...prediction,
    predictedOutcome,
    actualOutcome,
    verdict: actualOutcome ? (predictedOutcome === actualOutcome ? "correct" : "incorrect") : "pending"
  };
}

function getDateKey(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(date);

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;

  return `${year}-${month}-${day}`;
}

function formatLongDate(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Los_Angeles",
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  }).format(new Date(Date.UTC(year, month - 1, day, 12)));
}

export async function getMatchCenter() {
  noStore();

  const currentFixtures = await getLiveTournamentFixtures();
  const predictions = currentFixtures
    .map(predictMatch)
    .map(evaluatePrediction)
    .sort((left, right) => {
      const leftKickoff = left.fixture.kickoff ?? left.fixture.date;
      const rightKickoff = right.fixture.kickoff ?? right.fixture.date;
      return leftKickoff.localeCompare(rightKickoff);
    });

  const completed = predictions.filter((prediction) => prediction.fixture.status === "completed");
  const live = predictions.filter((prediction) => prediction.fixture.status === "live");
  const upcoming = predictions.filter((prediction) => prediction.fixture.status !== "completed");
  const predictionHistory = await syncPredictionHistory(predictions);
  const metrics = calculateModelMetrics(predictionHistory);
  const todayKey = getDateKey();
  const tomorrowDate = new Date(`${todayKey}T12:00:00-07:00`);
  tomorrowDate.setDate(tomorrowDate.getDate() + 1);
  const tomorrowKey = getDateKey(tomorrowDate);

  return {
    lastUpdated: new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles",
      dateStyle: "full",
      timeStyle: "short"
    }).format(new Date()),
    todayKey,
    todayLabel: formatLongDate(todayKey),
    tomorrowKey,
    tomorrowLabel: formatLongDate(tomorrowKey),
    predictions,
    completed,
    live,
    upcoming,
    predictionHistory,
    gradedCount: metrics.gradedCount,
    correctCount: metrics.correctCount,
    accuracy: metrics.accuracy,
    brierScore: metrics.brierScore,
    logLoss: metrics.logLoss
  };
}
