import type { Metadata } from "next";
import { Suspense } from "react";

import { AdDetailView } from "@/features/ads/ad-detail.view";
import { ListingDetailShimmer } from "@/features/listing-detail/components/listing-detail-shimmer.view";
import { listingDetailMetadata } from "@/lib/seo/detail-metadata";
import { getAdSeo } from "@/lib/seo/listing-seo.server";

type AdDetailPageProps = {
  params: Promise<{ id: string }>;
};

function AdDetailPageContent({ adId }: { adId: number }) {
  return <AdDetailView adId={adId} />;
}

export async function generateMetadata({
  params,
}: AdDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const adId = Number(id);
  const seo = await getAdSeo(adId);
  return listingDetailMetadata(seo, "آگهی");
}

export default async function AdDetailPage({ params }: AdDetailPageProps) {
  const { id } = await params;
  const adId = Number(id);

  if (!Number.isFinite(adId) || adId <= 0) {
    return null;
  }

  return (
    <Suspense fallback={<ListingDetailShimmer similarSectionTitle="آگهی‌های مشابه" />}>
      <AdDetailPageContent adId={adId} />
    </Suspense>
  );
}
