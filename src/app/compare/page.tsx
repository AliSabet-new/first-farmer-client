import type { Metadata } from "next";
import { Suspense } from "react";

import { CompareHomeView } from "@/features/compare/components/compare-home.view";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "نبض بازار | اول‌کشاورز",
  description:
    "قیمت میدان، عرضه‌های فعال کشاورزان و تأمین‌کننده‌ها را در یک نگاه مقایسه کنید.",
  openGraph: {
    title: "نبض بازار",
    description: "مقایسه قیمت میدان با آگهی‌ها و محصولات اول‌کشاورز",
  },
};

function CompareHomeFallback() {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-md space-y-4 bg-[#f3f6f1] px-4 py-8" dir="rtl">
      <Skeleton className="h-40 w-full rounded-2xl" />
      <Skeleton className="h-16 w-full rounded-2xl" />
      <Skeleton className="h-16 w-full rounded-2xl" />
      <Skeleton className="h-16 w-full rounded-2xl" />
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<CompareHomeFallback />}>
      <CompareHomeView />
    </Suspense>
  );
}
