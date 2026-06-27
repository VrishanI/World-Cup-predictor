import { predictMatch } from "@/lib/model";
import type { Fixture } from "@/lib/types";

export function decimalOddsToProbability(odds: number) {
  return odds > 0 ? 1 / odds : 0;
}

export function compareMarket(fixture: Fixture, homeOdds: number, drawOdds: number, awayOdds: number) {
  const prediction = predictMatch(fixture);
  const market = {
    home: decimalOddsToProbability(homeOdds),
    draw: decimalOddsToProbability(drawOdds),
    away: decimalOddsToProbability(awayOdds)
  };

  return {
    prediction,
    market,
    edge: {
      home: prediction.probabilities.homeWin - market.home,
      draw: prediction.probabilities.draw - market.draw,
      away: prediction.probabilities.awayWin - market.away
    }
  };
}
