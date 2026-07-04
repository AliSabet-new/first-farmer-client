import { Suspense } from "react";

import { AdsFeed } from "@/features/ads";
import { AdsFeedShimmer } from "@/features/ads/components/ads-shimmer";

export default function AdsPage() {
  return (
    <Suspense fallback={<AdsFeedShimmer cardCount={8} />}>
      <AdsFeed />
    </Suspense>
  );
}
