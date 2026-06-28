import { getTeamByNameOrFallback } from "@/lib/data";
import type {
  FeatureContribution,
  Fixture,
  MatchPrediction,
  MatchProbabilities,
  Team
} from "@/lib/types";
import { clamp } from "@/lib/utils";

const MAX_GOALS = 7;

function poisson(lambda: number, k: number) {
  return Math.exp(-lambda) * Math.pow(lambda, k) / factorial(k);
}

function factorial(n: number) {
  let result = 1;
  for (let index = 2; index <= n; index += 1) {
    result *= index;
  }
  return result;
}

function stageWeight(stage: string) {
  if (stage.includes("Final")) return 0.12;
  if (stage.includes("Semi")) return 0.09;
  if (stage.includes("Quarter")) return 0.07;
  if (stage.includes("Round")) return 0.05;
  return 0;
}

function regionBoost(home: Team, away: Team) {
  if (home.region === away.region) return 0;
  if (home.region === "North America") return 0.08;
  return 0;
}

function buildFeatureContributions(
  homeTeam: Team,
  awayTeam: Team,
  fixture: Fixture
): FeatureContribution[] {
  const eloDelta = (homeTeam.elo - awayTeam.elo) / 250;
  const rankDelta = (awayTeam.fifaRank - homeTeam.fifaRank) / 40;
  const formDelta = (homeTeam.form - awayTeam.form) * 1.8;
  const attackDelta = (homeTeam.attack - awayTeam.attack) * 1.5;
  const defenseDelta = (awayTeam.defense - homeTeam.defense) * 1.3;
  const xgDelta = (homeTeam.xg - awayTeam.xg) * 0.8;
  const restDelta = (fixture.restDaysHome - fixture.restDaysAway) / 8;
  const geoDelta = regionBoost(homeTeam, awayTeam);

  return [
    { label: "Elo gap", value: eloDelta, direction: eloDelta >= 0 ? "home" : "away" },
    {
      label: "FIFA ranking",
      value: rankDelta,
      direction: rankDelta >= 0 ? "home" : "away"
    },
    { label: "Recent form", value: formDelta, direction: formDelta >= 0 ? "home" : "away" },
    {
      label: "Attack quality",
      value: attackDelta,
      direction: attackDelta >= 0 ? "home" : "away"
    },
    {
      label: "Defensive edge",
      value: defenseDelta,
      direction: defenseDelta >= 0 ? "home" : "away"
    },
    { label: "xG signal", value: xgDelta, direction: xgDelta >= 0 ? "home" : "away" },
    { label: "Rest days", value: restDelta, direction: restDelta >= 0 ? "home" : "away" },
    {
      label: "Regional familiarity",
      value: geoDelta,
      direction: geoDelta === 0 ? "neutral" : "home"
    }
  ];
}

function expectedGoals(homeTeam: Team, awayTeam: Team, fixture: Fixture) {
  const stageFactor = stageWeight(fixture.stage);
  const homeBase =
    1.25 +
    (homeTeam.attack - awayTeam.defense) * 0.72 +
    (homeTeam.elo - awayTeam.elo) / 750 +
    (homeTeam.form - awayTeam.form) * 0.45 +
    regionBoost(homeTeam, awayTeam) +
    stageFactor +
    (fixture.restDaysHome - fixture.restDaysAway) * 0.02;

  const awayBase =
    1.05 +
    (awayTeam.attack - homeTeam.defense) * 0.68 +
    (awayTeam.elo - homeTeam.elo) / 820 +
    (awayTeam.form - homeTeam.form) * 0.4 +
    (awayTeam.xg - homeTeam.xg) * 0.16 +
    stageFactor * 0.6 +
    (fixture.restDaysAway - fixture.restDaysHome) * 0.018;

  return {
    home: clamp(homeBase, 0.25, 3.4),
    away: clamp(awayBase, 0.2, 3)
  };
}

function deriveProbabilities(homeLambda: number, awayLambda: number) {
  let homeWin = 0;
  let draw = 0;
  let awayWin = 0;
  let bestScore = { home: 0, away: 0, probability: 0 };

  for (let homeGoals = 0; homeGoals <= MAX_GOALS; homeGoals += 1) {
    for (let awayGoals = 0; awayGoals <= MAX_GOALS; awayGoals += 1) {
      const probability = poisson(homeLambda, homeGoals) * poisson(awayLambda, awayGoals);

      if (homeGoals > awayGoals) homeWin += probability;
      if (homeGoals === awayGoals) draw += probability;
      if (homeGoals < awayGoals) awayWin += probability;

      if (probability > bestScore.probability) {
        bestScore = { home: homeGoals, away: awayGoals, probability };
      }
    }
  }

  return {
    probabilities: {
      homeWin,
      draw,
      awayWin
    } satisfies MatchProbabilities,
    bestScore
  };
}

function buildExplanation(
  homeTeam: Team,
  awayTeam: Team,
  probabilities: MatchProbabilities,
  features: FeatureContribution[]
) {
  const sorted = [...features]
    .sort((left, right) => Math.abs(right.value) - Math.abs(left.value))
    .slice(0, 3);

  const leader =
    probabilities.homeWin >= probabilities.awayWin ? homeTeam.name : awayTeam.name;
  const chance = Math.max(probabilities.homeWin, probabilities.awayWin, probabilities.draw);

  const reasons = sorted
    .map((feature) => feature.label.toLowerCase())
    .join(", ")
    .replace(/, ([^,]*)$/, ", and $1");

  return `${leader} projects at ${(chance * 100).toFixed(
    0
  )}% on the strongest outcome because of ${reasons}.`;
}

export function predictMatch(input: Fixture): MatchPrediction {
  const homeTeam = getTeamByNameOrFallback(input.homeTeam);
  const awayTeam = getTeamByNameOrFallback(input.awayTeam);
  const features = buildFeatureContributions(homeTeam, awayTeam, input);
  const expected = expectedGoals(homeTeam, awayTeam, input);
  const { probabilities, bestScore } = deriveProbabilities(expected.home, expected.away);
  const confidenceScore =
    Math.max(probabilities.homeWin, probabilities.draw, probabilities.awayWin) -
    Math.min(probabilities.homeWin, probabilities.draw, probabilities.awayWin);

  return {
    fixture: input,
    homeTeam,
    awayTeam,
    expectedGoals: expected,
    probabilities,
    mostLikelyScore: bestScore,
    confidence:
      confidenceScore > 0.35 ? "High" : confidenceScore > 0.2 ? "Medium" : "Low",
    confidenceScore,
    explanation: buildExplanation(homeTeam, awayTeam, probabilities, features),
    features
  };
}
