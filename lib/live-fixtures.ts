import { allTeams, fallbackFixtures } from "@/lib/data";
import type { Fixture } from "@/lib/types";
import { slugify } from "@/lib/utils";

const WIKIPEDIA_PAGE_URL = "https://en.wikipedia.org/wiki/";
const GROUP_PAGE_TITLES = Array.from({ length: 12 }, (_, index) =>
  `2026_FIFA_World_Cup_Group_${String.fromCharCode(65 + index)}`
);
const STAGE_PAGE_TITLES = ["2026_FIFA_World_Cup_knockout_stage"];

const TEAM_ALIASES: Record<string, string[]> = {
  "Congo DR": ["Congo DR", "DR Congo", "Democratic Republic of the Congo"],
  "United States": ["United States", "USA"],
  "Cape Verde": ["Cape Verde", "Cabo Verde"],
  "Saudi Arabia": ["Saudi Arabia", "Saudi"],
  "South Korea": ["South Korea", "Korea Republic"],
  "Ivory Coast": ["Ivory Coast", "Côte d'Ivoire", "Cote d'Ivoire"]
};

const NORMALIZED_TEAM_LOOKUP = new Map<string, string>();
for (const team of allTeams) {
  NORMALIZED_TEAM_LOOKUP.set(normalizeTeamName(team.name), team.name);
}
for (const fixture of fallbackFixtures) {
  NORMALIZED_TEAM_LOOKUP.set(normalizeTeamName(fixture.homeTeam), fixture.homeTeam);
  NORMALIZED_TEAM_LOOKUP.set(normalizeTeamName(fixture.awayTeam), fixture.awayTeam);
}

for (const [canonical, aliases] of Object.entries(TEAM_ALIASES)) {
  NORMALIZED_TEAM_LOOKUP.set(normalizeTeamName(canonical), canonical);
  aliases.forEach((alias) => NORMALIZED_TEAM_LOOKUP.set(normalizeTeamName(alias), canonical));
}

function normalizeTeamName(name: string) {
  return name
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function normalizeTeamFromSource(name: string) {
  return NORMALIZED_TEAM_LOOKUP.get(normalizeTeamName(name)) ?? name.trim();
}

function stripHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&minus;/g, "-")
    .replace(/&amp;/g, "&")
    .replace(/&#160;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function parseKickoff(dateText: string, timeText: string, utcOffsetText: string) {
  const cleanOffset = utcOffsetText.replace("−", "-").replace("UTC", "").trim();
  const [hourChunk, minuteChunk] = timeText.replace(/\./g, "").split(":");
  const meridiem = timeText.toLowerCase().includes("p.m.") || timeText.toLowerCase().includes("pm");
  let hour = Number(hourChunk);
  if (meridiem && hour < 12) hour += 12;
  if (!meridiem && hour === 12) hour = 0;
  const minute = Number(minuteChunk.slice(0, 2));

  const date = new Date(`${dateText} 00:00:00 GMT${cleanOffset}`);
  if (Number.isNaN(date.getTime())) return undefined;

  date.setUTCHours(hour - Number(cleanOffset), minute, 0, 0);
  return date.toISOString();
}

function inferStatus(kickoff: string | undefined, homeGoals?: number, awayGoals?: number) {
  if (typeof homeGoals === "number" && typeof awayGoals === "number") {
    return "completed" as const;
  }

  if (!kickoff) {
    return "upcoming" as const;
  }

  const now = Date.now();
  const kickoffMs = new Date(kickoff).getTime();
  if (Number.isNaN(kickoffMs)) return "upcoming" as const;
  if (now >= kickoffMs + 3 * 60 * 60 * 1000) return "completed" as const;
  if (now >= kickoffMs) return "live" as const;
  return "upcoming" as const;
}

function buildFixtureId(stage: string, date: string, homeTeam: string, awayTeam: string) {
  return `${slugify(stage)}-${date}-${slugify(homeTeam)}-${slugify(awayTeam)}`;
}

function mergeWithFallbackFixture(liveFixture: Fixture) {
  const fallbackMatch =
    fallbackFixtures.find(
      (fixture) =>
        fixture.homeTeam === liveFixture.homeTeam &&
        fixture.awayTeam === liveFixture.awayTeam &&
        fixture.date === liveFixture.date
    ) ??
    fallbackFixtures.find(
      (fixture) =>
        fixture.homeTeam === liveFixture.homeTeam && fixture.awayTeam === liveFixture.awayTeam
    );

  return {
    ...fallbackMatch,
    ...liveFixture,
    restDaysHome: liveFixture.restDaysHome ?? fallbackMatch?.restDaysHome ?? 4,
    restDaysAway: liveFixture.restDaysAway ?? fallbackMatch?.restDaysAway ?? 4
  } satisfies Fixture;
}

function parseFixturesFromText(pageTitle: string, text: string) {
  const stage = pageTitle.includes("knockout") ? "Knockout Stage" : "Group Stage";
  const group = pageTitle.includes("Group_") ? pageTitle.at(-1) : undefined;
  const fixtures: Fixture[] = [];
  const teamPattern = [...NORMALIZED_TEAM_LOOKUP.values()]
    .filter((value, index, values) => values.indexOf(value) === index)
    .sort((left, right) => right.length - left.length)
    .map((name) => escapeRegExp(name))
    .join("|");

  const matchPattern = new RegExp(
    `([A-Z][a-z]+\\s+\\d{1,2},\\s+2026)\\s+(\\d{1,2}:\\d{2}\\s*(?:a\\.m\\.|p\\.m\\.))\\s+UTC([−-]\\d{1,2})\\s+(${teamPattern})\\s+(?:(\\d+)\\s*[–-]\\s*(\\d+)|Match\\s+\\d+)\\s+(${teamPattern})\\s+(?:Report\\s+\\d+\\s+)?([^\\[]*?)(?=(?:[A-Z][a-z]+\\s+\\d{1,2},\\s+2026\\s+\\d{1,2}:\\d{2}\\s*(?:a\\.m\\.|p\\.m\\.))|$)`,
    "g"
  );

  let match: RegExpExecArray | null;
  while ((match = matchPattern.exec(text)) !== null) {
    const [, dateText, timeText, offsetText, rawHomeTeam, homeGoalsText, awayGoalsText, rawAwayTeam, venueText] =
      match;
    const homeTeam = normalizeTeamFromSource(rawHomeTeam);
    const awayTeam = normalizeTeamFromSource(rawAwayTeam);
    const kickoff = parseKickoff(dateText, timeText, offsetText);
    const date = kickoff ? kickoff.slice(0, 10) : new Date(dateText).toISOString().slice(0, 10);
    const actualHomeGoals = homeGoalsText ? Number(homeGoalsText) : undefined;
    const actualAwayGoals = awayGoalsText ? Number(awayGoalsText) : undefined;
    const status = inferStatus(kickoff, actualHomeGoals, actualAwayGoals);

    fixtures.push(
      mergeWithFallbackFixture({
        id: buildFixtureId(stage, date, homeTeam, awayTeam),
        date,
        kickoff,
        stage,
        group,
        status,
        homeTeam,
        awayTeam,
        venue: venueText.trim() || `${stage} venue`,
        restDaysHome: 4,
        restDaysAway: 4,
        actualHomeGoals,
        actualAwayGoals
      })
    );
  }

  return fixtures;
}

async function fetchPageText(pageTitle: string) {
  const response = await fetch(`${WIKIPEDIA_PAGE_URL}${pageTitle}`, {
    cache: "no-store",
    headers: {
      "user-agent": "World-Cup-Forecast-Lab/1.0 (live schedule refresh)"
    },
    signal: AbortSignal.timeout(3000)
  });

  if (!response.ok) {
    throw new Error(`Wikipedia fetch failed for ${pageTitle}: ${response.status}`);
  }

  return stripHtml(await response.text());
}

export async function getLiveTournamentFixtures() {
  const pageTitles = [...GROUP_PAGE_TITLES, ...STAGE_PAGE_TITLES];

  const liveFixtures = (
    await Promise.all(
      pageTitles.map(async (pageTitle) => {
        try {
          const text = await fetchPageText(pageTitle);
          return parseFixturesFromText(pageTitle, text);
        } catch {
          return [];
        }
      })
    )
  ).flat();

  if (liveFixtures.length === 0) {
    return fallbackFixtures;
  }

  const dedupedFixtures = new Map<string, Fixture>();
  for (const fixture of [...fallbackFixtures, ...liveFixtures]) {
    const key = `${fixture.date}|${fixture.homeTeam}|${fixture.awayTeam}|${fixture.stage}`;
    dedupedFixtures.set(key, {
      ...dedupedFixtures.get(key),
      ...fixture
    });
  }

  return [...dedupedFixtures.values()].sort((left, right) => {
    const leftKickoff = left.kickoff ?? `${left.date}T23:59:59Z`;
    const rightKickoff = right.kickoff ?? `${right.date}T23:59:59Z`;
    return leftKickoff.localeCompare(rightKickoff);
  });
}
