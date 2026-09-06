import { Suspense } from "react";

import { SupplyRequestPageView } from "@/features/marketplace/supply-request-page.view";

export default function InputsSuppliersRequestPage() {
  return (
    <Suspense fallback={null}>
      <SupplyRequestPageView stack="INPUTS" />
    </Suspense>
  );
}
