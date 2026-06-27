import { MarketComparisonClient } from "@/components/market-comparison-client";
import { SectionHeading } from "@/components/section-heading";
import { featuredFixtures } from "@/lib/data";

export default function MarketPage() {
  return (
    <main>
      <SectionHeading
        eyebrow="Market comparison"
        title="Model probability vs implied market probability"
        description="Enter decimal odds and compare them against the model forecast. This page is framed as pricing analysis only and is intentionally not presented as gambling advice."
      />
      <MarketComparisonClient fixtures={featuredFixtures} />
    </main>
  );
}
