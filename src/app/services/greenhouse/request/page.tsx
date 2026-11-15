import { Suspense } from "react";

import { ServiceRequestPageView } from "@/features/service-providers";

export default function ServicesGreenhouseRequestPage() {
  return (
    <Suspense fallback={null}>
      <ServiceRequestPageView category="GREENHOUSE" />
    </Suspense>
  );
}
