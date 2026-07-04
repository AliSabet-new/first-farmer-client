import { Suspense } from "react";

import { ProductsFeed } from "@/features/products";
import { ProductsFeedShimmer } from "@/features/products/components/products-shimmer";

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsFeedShimmer cardCount={8} />}>
      <ProductsFeed />
    </Suspense>
  );
}
