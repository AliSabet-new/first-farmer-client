import { Suspense } from "react";

import { RequestDetailPageView } from "@/features/marketplace";
import { Skeleton } from "@/components/ui/skeleton";

type PageProps = {
  params: Promise<{ id: string }>;
};

const DetailFallback = () => (
  <div className="mx-auto max-w-md space-y-4 px-4 py-6" dir="rtl">
    <Skeleton className="h-8 w-40" />
    <Skeleton className="h-40 w-full rounded-2xl" />
    <Skeleton className="h-32 w-full rounded-2xl" />
  </div>
);

export default async function ProfileRequestDetailPage({ params }: PageProps) {
  const { id } = await params;
  return (
    <Suspense fallback={<DetailFallback />}>
      <RequestDetailPageView requestId={Number(id)} />
    </Suspense>
  );
}
