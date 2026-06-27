import { NextRequest, NextResponse } from "next/server";
import { featuredFixtures, getFeaturedFixtureById } from "@/lib/data";
import { compareMarket } from "@/lib/market";

export async function GET(request: NextRequest) {
  const fixtureId = request.nextUrl.searchParams.get("fixtureId") ?? featuredFixtures[0]?.id;
  const fixture = getFeaturedFixtureById(fixtureId) ?? featuredFixtures[0];

  if (!fixture) {
    return NextResponse.json({ error: "No fixture available" }, { status: 400 });
  }

  const homeOdds = Number(request.nextUrl.searchParams.get("homeOdds") ?? "2.1");
  const drawOdds = Number(request.nextUrl.searchParams.get("drawOdds") ?? "3.2");
  const awayOdds = Number(request.nextUrl.searchParams.get("awayOdds") ?? "3.6");

  return NextResponse.json(compareMarket(fixture, homeOdds, drawOdds, awayOdds));
}
