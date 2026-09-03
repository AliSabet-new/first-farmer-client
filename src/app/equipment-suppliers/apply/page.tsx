import { Suspense } from "react";

import { SupplierApplyPageView } from "@/features/suppliers";

export default function EquipmentSuppliersApplyPage() {
  return (
    <Suspense fallback={null}>
      <SupplierApplyPageView kind="EQUIPMENT" />
    </Suspense>
  );
}
