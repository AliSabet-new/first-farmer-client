import { EquipmentRequestDetailPageView } from "@/features/equipment/equipment-request-detail-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EquipmentRequestDetailPage({ params }: PageProps) {
  const { id } = await params;
  return <EquipmentRequestDetailPageView requestId={Number(id)} />;
}
