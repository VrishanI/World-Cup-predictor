export type Team = {
  name: string;
  slug: string;
  group: string;
  region: string;
  elo: number;
  fifaRank: number;
  attack: number;
  defense: number;
  form: number;
  xg: number;
};

export type Fixture = {
  id: string;
  date: string;
  kickoff?: string;
  stage: string;
  group?: string;
  status?: "completed" | "live" | "upcoming";
  homeTeam: string;
  awayTeam: string;
  venue: string;
  restDaysHome: number;
  restDaysAway: number;
  actualHomeGoals?: number;
  actualAwayGoals?: number;
};

export type OddsRow = {
  fixtureId: string;
  homeOdds: number;
  drawOdds: number;
  awayOdds: number;
};

export type MatchProbabilities = {
  homeWin: number;
  draw: number;
  awayWin: number;
};

export type FeatureContribution = {
  label: string;
  value: number;
  direction: "home" | "away" | "neutral";
};

export type MatchPrediction = {
  fixture: Fixture;
  homeTeam: Team;
  awayTeam: Team;
  expectedGoals: {
    home: number;
    away: number;
  };
  probabilities: MatchProbabilities;
  mostLikelyScore: {
    home: number;
    away: number;
    probability: number;
  };
  confidence: "High" | "Medium" | "Low";
  confidenceScore: number;
  explanation: string;
  features: FeatureContribution[];
};

export type MatchOutcome = "home" | "draw" | "away";

export type EvaluatedMatchPrediction = MatchPrediction & {
  predictedOutcome: MatchOutcome;
  actualOutcome?: MatchOutcome;
  verdict: "correct" | "incorrect" | "pending";
};

export type TeamSimulationResult = {
  team: Team;
  advanceGroup: number;
  roundOf32: number;
  roundOf16: number;
  quarterfinal: number;
  semifinal: number;
  final: number;
  champion: number;
  averagePoints: number;
};

export type BracketMatch = {
  round: string;
  homeTeam: string;
  awayTeam: string;
  winner: string;
  score: string;
};

export type TournamentSimulation = {
  iterations: number;
  generatedAt: string;
  teams: TeamSimulationResult[];
  sampleBracket: BracketMatch[];
};

export type PredictionHistoryEntry = {
  fixtureId: string;
  loggedAt: string;
  kickoff?: string;
  stage: string;
  group?: string;
  homeTeam: string;
  awayTeam: string;
  venue: string;
  probabilities: MatchProbabilities;
  expectedGoals: {
    home: number;
    away: number;
  };
  predictedOutcome: MatchOutcome;
  confidence: "High" | "Medium" | "Low";
  confidenceScore: number;
  actualHomeGoals?: number;
  actualAwayGoals?: number;
  actualOutcome?: MatchOutcome;
  resolvedAt?: string;
  verdict: "correct" | "incorrect" | "pending";
};

export type ModelMetrics = {
  gradedCount: number;
  correctCount: number;
  accuracy: number;
  brierScore: number | null;
  logLoss: number | null;
};
