import type { Fixture } from "@/lib/types";

const WIKIPEDIA_GROUP_URL = "https://en.wikipedia.org/wiki/2026_FIFA_World_Cup_Group_";

const TEAM_ALIASES: Record<string, string[]> = {
  "Congo DR": ["Congo DR", "DR Congo", "Democratic Republic of the Congo"],
  "United States": ["United States", "USA"],
  "Cape Verde": ["Cape Verde", "Cabo Verde"],
  "New Zealand": ["New Zealand", "New Zealand Aotearoa"],
  "Saudi Arabia": ["Saudi Arabia", "Saudi"]
};

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function stripHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#160;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildNamePattern(teamName: string) {
  const aliases = TEAM_ALIASES[teamName] ?? [teamName];
  return aliases.map((alias) => escapeRegExp(alias)).join("|");
}

function extractScore(text: string, fixture: Fixture) {
  const home = buildNamePattern(fixture.homeTeam);
  const away = buildNamePattern(fixture.awayTeam);
  const scorePattern = new RegExp(`(?:${home})\\s+(\\d+)\\s*[–-]\\s*(\\d+)\\s+(?:${away})`, "i");
  const reversePattern = new RegExp(`(?:${away})\\s+(\\d+)\\s*[–-]\\s*(\\d+)\\s+(?:${home})`, "i");

  const directMatch = text.match(scorePattern);
  if (directMatch) {
    return {
      homeGoals: Number(directMatch[1]),
      awayGoals: Number(directMatch[2])
    };
  }

  const reverseMatch = text.match(reversePattern);
  if (reverseMatch) {
    return {
      homeGoals: Number(reverseMatch[2]),
      awayGoals: Number(reverseMatch[1])
    };
  }

  return null;
}

async function fetchGroupPage(group: string) {
  const response = await fetch(`${WIKIPEDIA_GROUP_URL}${group}`, {
    cache: "no-store",
    headers: {
      "user-agent": "World-Cup-Forecast-Lab/1.0 (Next.js server-side refresh)"
    },
    signal: AbortSignal.timeout(2500)
  });

  if (!response.ok) {
    throw new Error(`Wikipedia fetch failed for group ${group}: ${response.status}`);
  }

  return stripHtml(await response.text());
}

function inferStatus(fixture: Fixture, hasScore: boolean, now: Date) {
  if (hasScore) return "completed" as const;
  if (!fixture.kickoff) return fixture.status ?? "upcoming";

  const kickoff = new Date(fixture.kickoff);
  if (Number.isNaN(kickoff.getTime())) return fixture.status ?? "upcoming";

  if (now.getTime() >= kickoff.getTime() + 3 * 60 * 60 * 1000) {
    return "completed" as const;
  }

  if (now.getTime() >= kickoff.getTime()) {
    return "live" as const;
  }

  return "upcoming" as const;
}

export async function withLiveFixtureUpdates(fixtures: Fixture[]) {
  const now = new Date();
  const todayKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Los_Angeles",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(now);
  const todayDate = new Date(`${todayKey}T12:00:00-07:00`);
  const minDate = new Date(todayDate);
  const maxDate = new Date(todayDate);
  minDate.setDate(minDate.getDate() - 2);
  maxDate.setDate(maxDate.getDate() + 1);

  const groups = [
    ...new Set(
      fixtures
        .filter((fixture) => {
          const fixtureDate = new Date(`${fixture.date}T12:00:00-07:00`);
          return fixtureDate >= minDate && fixtureDate <= maxDate;
        })
        .map((fixture) => fixture.group)
        .filter(Boolean)
    )
  ] as string[];
  const pageTextByGroup = new Map<string, string>();

  await Promise.all(
    groups.map(async (group) => {
      try {
        pageTextByGroup.set(group, await fetchGroupPage(group));
      } catch {
        // Fallback to the seed fixture when live fetching fails.
      }
    })
  );

  return fixtures.map((fixture) => {
    const pageText = fixture.group ? pageTextByGroup.get(fixture.group) : undefined;
    const score = pageText ? extractScore(pageText, fixture) : null;
    const status = inferStatus(fixture, Boolean(score), now);

    return {
      ...fixture,
      status,
      actualHomeGoals: score?.homeGoals ?? fixture.actualHomeGoals,
      actualAwayGoals: score?.awayGoals ?? fixture.actualAwayGoals
    } satisfies Fixture;
  });
}
