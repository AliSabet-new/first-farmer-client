import { Suspense } from "react";

import { ServiceProviderApplyPageView } from "@/features/service-providers/apply/service-provider-apply-page.view";

export default function ServicesLABApplyPage() {
  return (
    <Suspense fallback={null}>
      <ServiceProviderApplyPageView category="LAB" />
    </Suspense>
  );
}
