import { Suspense } from "react";

import { CreateHubPage } from "@/features/create/create-hub.view";
import { ServicesApplyQuery } from "@/features/services/services-apply-query.view";

export default function ServicesPage() {
  return (
    <>
      <CreateHubPage />
      <Suspense fallback={null}>
        <ServicesApplyQuery />
      </Suspense>
    </>
  );
}
