import { Suspense } from "react";

import { EquipmentCreatePageView } from "@/features/equipment";

export default function EquipmentNewPage() {
  return (
    <Suspense fallback={null}>
      <EquipmentCreatePageView />
    </Suspense>
  );
}
