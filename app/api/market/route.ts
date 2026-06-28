import { NextRequest, NextResponse } from "next/server";
import { compareMarket } from "@/lib/market";
import { getMatchCenter } from "@/lib/match-center";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const matchCenter = await getMatchCenter();
  const liveFixtures = matchCenter.upcoming.map((prediction) => prediction.fixture);
  const fixtureId = request.nextUrl.searchParams.get("fixtureId") ?? liveFixtures[0]?.id;
  const fixture = liveFixtures.find((row) => row.id === fixtureId) ?? liveFixtures[0];

  if (!fixture) {
    return NextResponse.json({ error: "No fixture available" }, { status: 400 });
  }

  const homeOdds = Number(request.nextUrl.searchParams.get("homeOdds") ?? "2.1");
  const drawOdds = Number(request.nextUrl.searchParams.get("drawOdds") ?? "3.2");
  const awayOdds = Number(request.nextUrl.searchParams.get("awayOdds") ?? "3.6");

  return NextResponse.json(compareMarket(fixture, homeOdds, drawOdds, awayOdds));
}
