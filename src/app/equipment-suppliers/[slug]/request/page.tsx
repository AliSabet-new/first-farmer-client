import { DirectSupplyRequestPageView } from "@/features/marketplace/direct-supply-request-page.view";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function EquipmentSupplierBusinessRequestPage({
  params,
}: PageProps) {
  const { slug } = await params;
  return <DirectSupplyRequestPageView slug={slug} stack="EQUIPMENT" />;
}
