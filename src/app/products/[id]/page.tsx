import type { Metadata } from "next";
import { Suspense } from "react";

import { ProductDetailView } from "@/features/products/product-detail.view";
import { ListingDetailShimmer } from "@/features/listing-detail/components/listing-detail-shimmer.view";
import { listingDetailMetadata } from "@/lib/seo/detail-metadata";
import { getProductSeo } from "@/lib/seo/listing-seo.server";

type ProductDetailPageProps = {
  params: Promise<{ id: string }>;
};

function ProductDetailPageContent({ productId }: { productId: number }) {
  return <ProductDetailView productId={productId} />;
}

export async function generateMetadata({
  params,
}: ProductDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const productId = Number(id);
  const seo = await getProductSeo(productId);
  return listingDetailMetadata(seo, "محصول");
}

export default async function ProductDetailPage({ params }: ProductDetailPageProps) {
  const { id } = await params;
  const productId = Number(id);

  if (!Number.isFinite(productId) || productId <= 0) {
    return null;
  }

  return (
    <Suspense fallback={<ListingDetailShimmer similarSectionTitle="محصولات مشابه" />}>
      <ProductDetailPageContent productId={productId} />
    </Suspense>
  );
}
