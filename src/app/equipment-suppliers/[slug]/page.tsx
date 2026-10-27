import type { Metadata } from "next";
import { Suspense } from "react";

import { BusinessDetailView } from "@/features/businesses";
import { listingDetailMetadata } from "@/lib/seo/detail-metadata";
import { getSupplierSeo } from "@/lib/seo/listing-seo.server";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const seo = await getSupplierSeo(slug, "equipment-suppliers");
  return listingDetailMetadata(seo, "تأمین‌کننده تجهیزات");
}

export default async function EquipmentSupplierBusinessPage({ params }: PageProps) {
  const { slug } = await params;
  return (
    <Suspense fallback={null}>
      <BusinessDetailView slug={slug} kind="EQUIPMENT" />
    </Suspense>
  );
}
