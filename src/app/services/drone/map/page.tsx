import { Suspense } from "react";

import { ServiceMapPageView } from "@/features/service-providers";

export default function ServicesDRONEMapPage() {
  return (
    <Suspense fallback={null}>
      <ServiceMapPageView category="DRONE" />
    </Suspense>
  );
}
