import { Suspense } from "react";

import { SupplyRequestPageView } from "@/features/marketplace/supply-request-page.view";

export default function ProductSuppliersRequestPage() {
  return (
    <Suspense fallback={null}>
      <SupplyRequestPageView stack="PRODUCT" />
    </Suspense>
  );
}
