import { buildGroupFixtures, getAllGroups, getGroupTeams } from "@/lib/data";
import { predictMatch } from "@/lib/model";
import type {
  BracketMatch,
  Fixture,
  MatchPrediction,
  Team,
  TeamSimulationResult,
  TournamentSimulation
} from "@/lib/types";

type Standing = {
  team: Team;
  points: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDiff: number;
  wins: number;
  groupRank?: number;
};

type KnockoutTeam = Standing & {
  routeTag: string;
};

function sampleGoals(prediction: MatchPrediction) {
  const homeNoise = (Math.random() - 0.5) * 0.9;
  const awayNoise = (Math.random() - 0.5) * 0.85;
  const home = Math.max(
    0,
    Math.round(prediction.expectedGoals.home + homeNoise + Math.random() * 0.6)
  );
  const away = Math.max(
    0,
    Math.round(prediction.expectedGoals.away + awayNoise + Math.random() * 0.6)
  );

  return { home, away };
}

function resolveKnockout(prediction: MatchPrediction) {
  const base = sampleGoals(prediction);
  if (base.home !== base.away) {
    return base;
  }

  const tieBreaker =
    prediction.probabilities.homeWin >= prediction.probabilities.awayWin ? "home" : "away";

  return tieBreaker === "home"
    ? { home: base.home + 1, away: base.away }
    : { home: base.home, away: base.away + 1 };
}

function createStandings() {
  return new Map<string, Standing>();
}

function ensureStanding(table: Map<string, Standing>, team: Team) {
  const existing = table.get(team.name);
  if (existing) return existing;

  const created: Standing = {
    team,
    points: 0,
    goalsFor: 0,
    goalsAgainst: 0,
    goalDiff: 0,
    wins: 0
  };

  table.set(team.name, created);
  return created;
}

function playGroupMatch(fixture: Fixture, table: Map<string, Standing>) {
  const prediction = predictMatch(fixture);
  const result = sampleGoals(prediction);

  const home = ensureStanding(table, prediction.homeTeam);
  const away = ensureStanding(table, prediction.awayTeam);

  home.goalsFor += result.home;
  home.goalsAgainst += result.away;
  away.goalsFor += result.away;
  away.goalsAgainst += result.home;
  home.goalDiff = home.goalsFor - home.goalsAgainst;
  away.goalDiff = away.goalsFor - away.goalsAgainst;

  if (result.home > result.away) {
    home.points += 3;
    home.wins += 1;
  } else if (result.home < result.away) {
    away.points += 3;
    away.wins += 1;
  } else {
    home.points += 1;
    away.points += 1;
  }
}

function rankGroup(table: Map<string, Standing>) {
  return [...table.values()].sort((left, right) => {
    if (right.points !== left.points) return right.points - left.points;
    if (right.goalDiff !== left.goalDiff) return right.goalDiff - left.goalDiff;
    if (right.goalsFor !== left.goalsFor) return right.goalsFor - left.goalsFor;
    if (right.wins !== left.wins) return right.wins - left.wins;
    return right.team.elo - left.team.elo;
  });
}

function pairKnockoutRound(round: string, entrants: KnockoutTeam[]) {
  const matches: Array<{ home: KnockoutTeam; away: KnockoutTeam; round: string }> = [];

  for (let index = 0; index < entrants.length / 2; index += 1) {
    matches.push({
      home: entrants[index],
      away: entrants[entrants.length - 1 - index],
      round
    });
  }

  return matches;
}

function playKnockoutRound(
  round: string,
  entrants: KnockoutTeam[],
  bracket: BracketMatch[],
  advancements: Map<string, { r32: boolean; r16: boolean; qf: boolean; sf: boolean; f: boolean; c: boolean }>
) {
  const nextRound: KnockoutTeam[] = [];

  for (const match of pairKnockoutRound(round, entrants)) {
    const prediction = predictMatch({
      id: `${round}-${match.home.team.slug}-${match.away.team.slug}`,
      date: "2026-07-01",
      stage: round,
      homeTeam: match.home.team.name,
      awayTeam: match.away.team.name,
      venue: round,
      restDaysHome: 5,
      restDaysAway: 5
    });
    const result = resolveKnockout(prediction);
    const winner = result.home > result.away ? match.home : match.away;
    const winnerProgress = advancements.get(winner.team.name);

    if (winnerProgress) {
      if (round === "Round of 32") winnerProgress.r16 = true;
      if (round === "Round of 16") winnerProgress.qf = true;
      if (round === "Quarterfinal") winnerProgress.sf = true;
      if (round === "Semifinal") winnerProgress.f = true;
      if (round === "Final") winnerProgress.c = true;
    }

    bracket.push({
      round,
      homeTeam: match.home.team.name,
      awayTeam: match.away.team.name,
      winner: winner.team.name,
      score: `${result.home}-${result.away}`
    });

    nextRound.push({ ...winner, routeTag: `${round}:${winner.team.name}` });
  }

  return nextRound;
}

export function simulateTournament(iterations = 10000): TournamentSimulation {
  const baseTeamMap = new Map<
    string,
    TeamSimulationResult & { sumPoints: number }
  >();

  for (const group of getAllGroups()) {
    for (const team of getGroupTeams(group)) {
      baseTeamMap.set(team.name, {
        team,
        advanceGroup: 0,
        roundOf32: 0,
        roundOf16: 0,
        quarterfinal: 0,
        semifinal: 0,
        final: 0,
        champion: 0,
        averagePoints: 0,
        sumPoints: 0
      });
    }
  }

  let sampleBracket: BracketMatch[] = [];
  const fixtures = buildGroupFixtures();

  for (let iteration = 0; iteration < iterations; iteration += 1) {
    const groupTables = new Map<string, Standing[]>();
    const thirdPlaceRows: Standing[] = [];
    const advancementFlags = new Map<
      string,
      { r32: boolean; r16: boolean; qf: boolean; sf: boolean; f: boolean; c: boolean }
    >();

    for (const teamName of baseTeamMap.keys()) {
      advancementFlags.set(teamName, {
        r32: false,
        r16: false,
        qf: false,
        sf: false,
        f: false,
        c: false
      });
    }

    for (const group of getAllGroups()) {
      const table = createStandings();
      const groupFixtures = fixtures.filter((fixture) => fixture.id.startsWith(`${group}-`));
      for (const fixture of groupFixtures) {
        playGroupMatch(fixture, table);
      }

      const ranked = rankGroup(table).map((standing, index) => ({
        ...standing,
        groupRank: index + 1
      }));

      groupTables.set(group, ranked);
      thirdPlaceRows.push(ranked[2]);

      ranked.forEach((standing, index) => {
        const row = baseTeamMap.get(standing.team.name)!;
        row.sumPoints += standing.points;

        if (index < 2) {
          row.advanceGroup += 1;
          row.roundOf32 += 1;
          advancementFlags.get(standing.team.name)!.r32 = true;
        }
      });
    }

    const bestThirds = [...thirdPlaceRows]
      .sort((left, right) => {
        if (right.points !== left.points) return right.points - left.points;
        if (right.goalDiff !== left.goalDiff) return right.goalDiff - left.goalDiff;
        if (right.goalsFor !== left.goalsFor) return right.goalsFor - left.goalsFor;
        return right.team.elo - left.team.elo;
      })
      .slice(0, 8);

    bestThirds.forEach((standing) => {
      const row = baseTeamMap.get(standing.team.name)!;
      row.advanceGroup += 1;
      row.roundOf32 += 1;
      advancementFlags.get(standing.team.name)!.r32 = true;
    });

    const autoQualified = [...groupTables.values()].flatMap((group) => [group[0], group[1]]);
    const entrants = [...autoQualified, ...bestThirds]
      .sort((left, right) => {
        if ((left.groupRank ?? 9) !== (right.groupRank ?? 9)) {
          return (left.groupRank ?? 9) - (right.groupRank ?? 9);
        }
        if (right.points !== left.points) return right.points - left.points;
        if (right.goalDiff !== left.goalDiff) return right.goalDiff - left.goalDiff;
        return right.team.elo - left.team.elo;
      })
      .map((standing, index) => ({ ...standing, routeTag: `seed-${index + 1}` }));

    const bracket: BracketMatch[] = [];
    let roundOf16 = playKnockoutRound("Round of 32", entrants, bracket, advancementFlags);
    let quarterfinal = playKnockoutRound("Round of 16", roundOf16, bracket, advancementFlags);
    let semifinal = playKnockoutRound("Quarterfinal", quarterfinal, bracket, advancementFlags);
    let final = playKnockoutRound("Semifinal", semifinal, bracket, advancementFlags);
    playKnockoutRound("Final", final, bracket, advancementFlags);

    if (iteration === 0) {
      sampleBracket = bracket;
    }

    for (const [teamName, flags] of advancementFlags.entries()) {
      const row = baseTeamMap.get(teamName)!;
      if (flags.r16) row.roundOf16 += 1;
      if (flags.qf) row.quarterfinal += 1;
      if (flags.sf) row.semifinal += 1;
      if (flags.f) row.final += 1;
      if (flags.c) row.champion += 1;
    }
  }

  const teams = [...baseTeamMap.values()]
    .map((row) => ({
      team: row.team,
      advanceGroup: row.advanceGroup / iterations,
      roundOf32: row.roundOf32 / iterations,
      roundOf16: row.roundOf16 / iterations,
      quarterfinal: row.quarterfinal / iterations,
      semifinal: row.semifinal / iterations,
      final: row.final / iterations,
      champion: row.champion / iterations,
      averagePoints: row.sumPoints / iterations
    }))
    .sort((left, right) => right.champion - left.champion) satisfies TeamSimulationResult[];

  return {
    iterations,
    generatedAt: new Date().toISOString(),
    teams,
    sampleBracket
  };
}
