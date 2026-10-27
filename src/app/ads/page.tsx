import { Suspense } from "react";

import { AdsFeed } from "@/features/ads";
import { AdsFeedShimmer } from "@/features/ads/components/ads-shimmer";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "آگهی‌های کشاورزی",
  description:
    "آگهی‌های نهاده، ماشین‌آلات و تجهیزات کشاورزی در اول‌کشاورز — جستجو، مقایسه و تماس با آگهی‌دهنده.",
  path: "/ads",
});

export default function AdsPage() {
  return (
    <Suspense fallback={<AdsFeedShimmer cardCount={8} />}>
      <AdsFeed />
    </Suspense>
  );
}
