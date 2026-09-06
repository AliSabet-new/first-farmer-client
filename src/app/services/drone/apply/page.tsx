import { Suspense } from "react";

import { ServiceProviderApplyPageView } from "@/features/service-providers/apply/service-provider-apply-page.view";

export default function ServicesDRONEApplyPage() {
  return (
    <Suspense fallback={null}>
      <ServiceProviderApplyPageView category="DRONE" />
    </Suspense>
  );
}
