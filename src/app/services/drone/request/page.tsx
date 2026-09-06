import { Suspense } from "react";

import { ServiceRequestPageView } from "@/features/service-providers";

export default function ServicesDroneRequestPage() {
  return (
    <Suspense fallback={null}>
      <ServiceRequestPageView category="DRONE" />
    </Suspense>
  );
}
