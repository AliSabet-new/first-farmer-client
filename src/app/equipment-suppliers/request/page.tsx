import { Suspense } from "react";

import { SupplyRequestPageView } from "@/features/marketplace/supply-request-page.view";

export default function EquipmentSuppliersRequestPage() {
  return (
    <Suspense fallback={null}>
      <SupplyRequestPageView stack="EQUIPMENT" />
    </Suspense>
  );
}
