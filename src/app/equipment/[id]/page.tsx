import { EquipmentDetailPageView } from "@/features/equipment";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EquipmentDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <EquipmentDetailPageView id={Number(id)} />;
}
