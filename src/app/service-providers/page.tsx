import { Suspense } from "react";

import { ServiceProvidersHubPageView } from "@/features/service-providers";

export default function ServiceProvidersHubPage() {
  return (
    <Suspense fallback={null}>
      <ServiceProvidersHubPageView />
    </Suspense>
  );
}
