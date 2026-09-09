import { Suspense } from "react";

import { ServiceProvidersListPageView } from "@/features/service-providers";

export default function ServicesDroneListPage() {
  return (
    <Suspense fallback={null}>
      <ServiceProvidersListPageView category="DRONE" />
    </Suspense>
  );
}
