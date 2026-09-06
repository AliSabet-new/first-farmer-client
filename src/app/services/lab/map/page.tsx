import { Suspense } from "react";

import { ServiceMapPageView } from "@/features/service-providers";

export default function ServicesLABMapPage() {
  return (
    <Suspense fallback={null}>
      <ServiceMapPageView category="LAB" />
    </Suspense>
  );
}
