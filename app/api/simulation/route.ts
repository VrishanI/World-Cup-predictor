import { NextRequest, NextResponse } from "next/server";
import { simulateTournament } from "@/lib/simulator";

export async function GET(request: NextRequest) {
  const iterationsParam = Number(request.nextUrl.searchParams.get("iterations") ?? "10000");
  const iterations = Number.isFinite(iterationsParam) ? Math.max(1000, iterationsParam) : 10000;

  return NextResponse.json(simulateTournament(iterations));
}
