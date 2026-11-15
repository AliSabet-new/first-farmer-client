import { Suspense } from "react";

import { ServiceMapPageView } from "@/features/service-providers";

export default function ServicesGreenhouseMapPage() {
  return (
    <Suspense fallback={null}>
      <ServiceMapPageView category="GREENHOUSE" />
    </Suspense>
  );
}
