import { Suspense } from "react";

import { ProductsFeed } from "@/features/products";
import { ProductsFeedShimmer } from "@/features/products/components/products-shimmer";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata({
  title: "محصولات کشاورزی",
  description:
    "خرید و فروش محصولات زراعی، باغی و دامی در اول‌کشاورز — مشاهده قیمت، مشخصات و ارتباط مستقیم با فروشنده.",
  path: "/products",
});

export default function ProductsPage() {
  return (
    <Suspense fallback={<ProductsFeedShimmer cardCount={8} />}>
      <ProductsFeed />
    </Suspense>
  );
}
