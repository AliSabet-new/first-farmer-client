import type { Metadata } from "next";
import { Suspense } from "react";

import { CompareCommodityView } from "@/features/compare/components/compare-commodity.view";
import { Skeleton } from "@/components/ui/skeleton";

type CompareCommodityPageProps = {
  params: Promise<{ commodityKey: string }>;
  searchParams: Promise<{ name?: string }>;
};

export async function generateMetadata({
  params,
  searchParams,
}: CompareCommodityPageProps): Promise<Metadata> {
  const { commodityKey } = await params;
  const { name } = await searchParams;
  const titleName = name?.trim() || `کالا ${commodityKey}`;
  return {
    title: `${titleName} | نبض بازار`,
    description: `قیمت میدان و عرضه‌های فعال برای ${titleName}`,
  };
}

function CommodityFallback() {
  return (
    <div className="mx-auto min-h-dvh w-full max-w-md space-y-3 bg-[#f3f6f1] px-4 py-6" dir="rtl">
      <Skeleton className="h-12 w-full rounded-2xl" />
      <Skeleton className="h-24 w-full rounded-2xl" />
      <Skeleton className="h-40 w-full rounded-2xl" />
      <Skeleton className="h-48 w-full rounded-2xl" />
    </div>
  );
}

export default async function CompareCommodityPage({ params }: CompareCommodityPageProps) {
  const { commodityKey } = await params;
  const trackedItemId = Number(commodityKey);

  if (!Number.isFinite(trackedItemId) || trackedItemId <= 0) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-md items-center justify-center px-4 text-sm text-muted-foreground" dir="rtl">
        شناسه کالا نامعتبر است.
      </div>
    );
  }

  return (
    <Suspense fallback={<CommodityFallback />}>
      <CompareCommodityView trackedItemId={trackedItemId} />
    </Suspense>
  );
}
