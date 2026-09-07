import { Suspense } from "react";

import { ServicesPageView } from "@/features/services";

export default function ServicesPage() {
  return (
    <Suspense fallback={null}>
      <ServicesPageView />
    </Suspense>
  );
}
