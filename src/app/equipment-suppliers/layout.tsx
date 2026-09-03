import { EquipmentSuppliersLayoutShell } from "@/app/equipment-suppliers/equipment-suppliers-layout-shell";

export default function EquipmentSuppliersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <EquipmentSuppliersLayoutShell>{children}</EquipmentSuppliersLayoutShell>;
}
