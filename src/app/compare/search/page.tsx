import type { Metadata } from "next";
import { Suspense } from "react";

import { CompareSearchView } from "@/features/compare/components/compare-search.view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "جستجوی کالا | نبض بازار",
  description: "جستجوی کالاهای رصدشده بازار برای مقایسه قیمت",
};

function SearchFallback() {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-md space-y-3 bg-[#f3f6f1] px-4 py-6" dir="rtl">
      <Skeleton className="h-12 w-full rounded-2xl" />
      <Skeleton className="h-16 w-full rounded-2xl" />
      <Skeleton className="h-16 w-full rounded-2xl" />
    </div>
  );
}

export default function CompareSearchPage() {
  return (
    <Suspense fallback={<SearchFallback />}>
      <CompareSearchView />
    </Suspense>
  );
}
