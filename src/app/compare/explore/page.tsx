import type { Metadata } from "next";
import { Suspense } from "react";

import { CompareExploreView } from "@/features/compare/components/compare-explore.view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "راهنمای بازار | نبض بازار",
  description: "پیشنهاد خرید از بازار زنده برای کالاهایی بدون قیمت رسمی میدان",
};

function ExploreFallback() {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-md space-y-3 bg-[#f3f6f1] px-4 py-6" dir="rtl">
      <Skeleton className="h-28 w-full rounded-[1.35rem]" />
      <Skeleton className="h-24 w-full rounded-2xl" />
      <Skeleton className="h-40 w-full rounded-2xl" />
    </div>
  );
}

export default function CompareExplorePage() {
  return (
    <Suspense fallback={<ExploreFallback />}>
      <CompareExploreView />
    </Suspense>
  );
}
