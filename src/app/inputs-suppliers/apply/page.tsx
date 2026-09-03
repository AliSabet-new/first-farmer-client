import { Suspense } from "react";

import { SupplierApplyPageView } from "@/features/suppliers";

export default function InputsSuppliersApplyPage() {
  return (
    <Suspense fallback={null}>
      <SupplierApplyPageView kind="INPUTS" />
    </Suspense>
  );
}
