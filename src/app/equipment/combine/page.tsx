import { Suspense } from "react";

import { EquipmentListPageView } from "@/features/equipment";

export default function EquipmentCombinePage() {
  return (
    <Suspense fallback={null}>
      <EquipmentListPageView kind="COMBINE" />
    </Suspense>
  );
}
