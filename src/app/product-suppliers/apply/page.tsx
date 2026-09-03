import { Suspense } from "react";

import { SupplierApplyPageView } from "@/features/suppliers";

export default function ProductSuppliersApplyPage() {
  return (
    <Suspense fallback={null}>
      <SupplierApplyPageView kind="PRODUCT" />
    </Suspense>
  );
}
