import { Suspense } from "react";

import { ServiceMapPageView } from "@/features/service-providers";

export default function ServicesCOMBINEMapPage() {
  return (
    <Suspense fallback={null}>
      <ServiceMapPageView category="COMBINE" />
    </Suspense>
  );
}
