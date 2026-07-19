import { Suspense } from "react";

import { EquipmentMapPageView } from "@/features/equipment";

export default function EquipmentCombineMapPage() {
  return (
    <Suspense fallback={null}>
      <EquipmentMapPageView kind="COMBINE" />
    </Suspense>
  );
}
