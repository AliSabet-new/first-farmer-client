import { EquipmentEditPageView } from "@/features/equipment/equipment-edit-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EquipmentEditPage({ params }: PageProps) {
  const { id } = await params;
  return <EquipmentEditPageView equipmentId={Number(id)} />;
}
