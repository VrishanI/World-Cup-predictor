import { MarketComparisonClient } from "@/components/market-comparison-client";
import { SectionHeading } from "@/components/section-heading";
import { getMatchCenter } from "@/lib/match-center";

export const dynamic = "force-dynamic";

export default async function MarketPage() {
  const matchCenter = await getMatchCenter();
  const fixtures = matchCenter.upcoming.map((prediction) => prediction.fixture);

  return (
    <main>
      <SectionHeading
        eyebrow="Market comparison"
        title="Model probability vs implied market probability"
        description="Enter decimal odds and compare them against the model forecast. This page is framed as pricing analysis only and is intentionally not presented as gambling advice."
      />
      <MarketComparisonClient fixtures={fixtures} />
    </main>
  );
}
