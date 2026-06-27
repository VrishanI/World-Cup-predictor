import { cache } from "react";
import { getMatchCenter } from "@/lib/match-center";
import { simulateTournament } from "@/lib/simulator";

export async function getFeaturedPredictions() {
  return (await getMatchCenter()).predictions;
}

export const getTournamentSimulation = cache(() => simulateTournament(10000));
