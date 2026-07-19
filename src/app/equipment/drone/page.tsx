import { Suspense } from "react";

import { EquipmentListPageView } from "@/features/equipment";

export default function EquipmentDronePage() {
  return (
    <Suspense fallback={null}>
      <EquipmentListPageView kind="DRONE" />
    </Suspense>
  );
}
