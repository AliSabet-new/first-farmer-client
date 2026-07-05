import { Suspense } from "react";

import { PricesFeedView } from "@/features/prices/prices-feed.view";
import { PricesFeedShimmer } from "@/features/prices/components/prices-feed-shimmer.view";

export default function PricesPage() {
  return (
    <Suspense fallback={<PricesFeedShimmer />}>
      <PricesFeedView />
    </Suspense>
  );
}
