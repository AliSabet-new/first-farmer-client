import { BusinessDetailView } from "@/features/businesses";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function EquipmentSupplierBusinessPage({ params }: PageProps) {
  const { slug } = await params;
  return <BusinessDetailView slug={slug} kind="EQUIPMENT" />;
}
