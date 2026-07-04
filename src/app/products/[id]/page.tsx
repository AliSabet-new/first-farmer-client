import { Suspense } from "react";

import { ProductDetailView } from "@/features/products/product-detail.view";
import { ListingDetailShimmer } from "@/features/listing-detail/components/listing-detail-shimmer.view";

type ProductDetailPageProps = {
  params: Promise<{ id: string }>;
};

function ProductDetailPageContent({ productId }: { productId: number }) {
  return <ProductDetailView productId={productId} />;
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
