import type { Metadata } from "next";
import { Suspense } from "react";

import { CompareTrayView } from "@/features/compare/components/compare-tray.view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "مقایسه عرضه‌ها | نبض بازار",
  description: "مقایسه تا سه عرضه انتخاب‌شده",
};

function TrayFallback() {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-md space-y-3 bg-[#f3f6f1] px-4 py-6" dir="rtl">
      <Skeleton className="h-12 w-full rounded-2xl" />
      <Skeleton className="h-40 w-full rounded-2xl" />
    </div>
  );
}

export default function CompareTrayPage() {
  return (
    <Suspense fallback={<TrayFallback />}>
      <CompareTrayView />
    </Suspense>
  );
}
