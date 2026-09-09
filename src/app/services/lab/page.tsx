import { Suspense } from "react";

import { ServiceProvidersListPageView } from "@/features/service-providers";

export default function ServicesLabListPage() {
  return (
    <Suspense fallback={null}>
      <ServiceProvidersListPageView category="LAB" />
    </Suspense>
  );
}
