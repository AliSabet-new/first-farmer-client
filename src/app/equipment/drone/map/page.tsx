import { Suspense } from "react";

import { EquipmentMapPageView } from "@/features/equipment";

export default function EquipmentDroneMapPage() {
  return (
    <Suspense fallback={null}>
      <EquipmentMapPageView kind="DRONE" />
    </Suspense>
  );
}
