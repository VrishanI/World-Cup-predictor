import { NextResponse } from "next/server";
import { getMatchCenter } from "@/lib/match-center";

export const dynamic = "force-dynamic";

export async function GET() {
  const matchCenter = await getMatchCenter();

  return NextResponse.json({
    generatedAt: new Date().toISOString(),
    lastUpdated: matchCenter.lastUpdated,
    accuracy: matchCenter.accuracy,
    predictions: matchCenter.predictions
  });
}
