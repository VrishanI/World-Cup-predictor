import groups from "@/data/groups.json";
import fixtures from "@/data/fixtures.json";
import oddsRows from "@/data/odds-sample.json";
import pastResults from "@/data/past-results.json";
import teams from "@/data/teams.json";
import type { Fixture, OddsRow, Team } from "@/lib/types";
import { slugify } from "@/lib/utils";

const rawTeamRows = teams as Team[];
const fixtureRows = fixtures as Fixture[];
const odds = oddsRows as OddsRow[];

const uniqueTeamMap = new Map<string, Team>();
for (const team of rawTeamRows) {
  if (!uniqueTeamMap.has(team.name)) {
    uniqueTeamMap.set(team.name, team);
  }
}

const teamRows = [...uniqueTeamMap.values()];

export const allTeams = teamRows;
export const fallbackFixtures = fixtureRows;
export const featuredFixtures = fixtureRows;
export const sampleOdds = odds;
export const historicalResults = pastResults as Array<Record<string, string | number>>;
export const groupsMap = groups as Record<string, string[]>;

export const teamByName = new Map(allTeams.map((team) => [team.name, team]));
export const teamBySlug = new Map(allTeams.map((team) => [team.slug, team]));

export function getTeamByName(name: string) {
  const team = teamByName.get(name);
  if (!team) {
    throw new Error(`Unknown team: ${name}`);
  }
  return team;
}

export function getTeamByNameOrFallback(name: string): Team {
  const known = teamByName.get(name);
  if (known) {
    return known;
  }

  return {
    name,
    slug: slugify(name),
    group: "?",
    region: "Global",
    elo: 1700,
    fifaRank: 48,
    attack: 1.02,
    defense: 1.02,
    form: 0.5,
    xg: 1.05
  };
}

export function getGroupTeams(group: string) {
  const names = groupsMap[group] ?? [];
  return names.map(getTeamByName);
}

export function getAllGroups() {
  return Object.keys(groupsMap).sort();
}

export function getFeaturedFixtureById(id: string) {
  return featuredFixtures.find((fixture) => fixture.id === id);
}

export function buildGroupFixtures() {
  const fixtures: Fixture[] = [];

  for (const group of getAllGroups()) {
    const teams = groupsMap[group];
    const schedule = [
      [0, 1],
      [2, 3],
      [0, 2],
      [1, 3],
      [0, 3],
      [1, 2]
    ];

    schedule.forEach(([homeIndex, awayIndex], index) => {
      fixtures.push({
        id: `${group}-${index + 1}`,
        date: `2026-06-${String(20 + index).padStart(2, "0")}`,
        stage: "Group Stage",
        homeTeam: teams[homeIndex],
        awayTeam: teams[awayIndex],
        venue: `Group ${group} Venue ${index + 1}`,
        restDaysHome: 4 + (index % 3),
        restDaysAway: 4 + ((index + 1) % 3)
      });
    });
  }

  return fixtures;
}
