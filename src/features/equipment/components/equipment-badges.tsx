"use client";

import { CombineIcon } from "@/components/combine-icon";
import { DroneIcon } from "@/components/drone-icon";
import { EQUIPMENT_AVAILABILITY_LABELS, type EquipmentKind } from "@/features/equipment/types";
import { cn } from "@/lib/utils";

export const EquipmentKindIcon = ({
  kind,
  className,
}: {
  kind: EquipmentKind;
  className?: string;
}) => {
  if (kind === "DRONE") {
    return <DroneIcon className={className} />;
  }

  return <CombineIcon className={className} />;
};

export const AvailabilityBadge = ({
  available,
  className,
}: {
  available: boolean;
  className?: string;
}) => (
  <span
    className={cn(
      "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold",
      available ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700",
      className,
    )}
  >
    <span
      className={cn(
        "size-1.5 rounded-full",
        available ? "animate-pulse bg-emerald-500" : "bg-rose-500",
      )}
    />
    {available ? EQUIPMENT_AVAILABILITY_LABELS.available : EQUIPMENT_AVAILABILITY_LABELS.busy}
  </span>
);
