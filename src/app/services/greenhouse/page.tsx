import { Suspense } from "react";

import { ServiceProvidersListPageView } from "@/features/service-providers";

export default function ServicesGreenhouseListPage() {
  return (
    <Suspense fallback={null}>
      <ServiceProvidersListPageView category="GREENHOUSE" />
    </Suspense>
  );
}
