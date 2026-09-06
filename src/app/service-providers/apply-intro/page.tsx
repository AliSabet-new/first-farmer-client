import { Suspense } from "react";

import { ServiceProviderApplyIntroPageView } from "@/features/service-providers/apply/service-provider-apply-intro-page.view";

export default function ServiceProvidersApplyIntroPage() {
  return (
    <Suspense fallback={null}>
      <ServiceProviderApplyIntroPageView />
    </Suspense>
  );
}
