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
  const seo = await getSupplierSeo(slug, "product-suppliers");
  return listingDetailMetadata(seo, "تأمین‌کننده محصول");
}

export default async function ProductSupplierBusinessPage({ params }: PageProps) {
  const { slug } = await params;
  return (
    <Suspense fallback={null}>
      <BusinessDetailView slug={slug} kind="PRODUCT" />
    </Suspense>
  );
}
