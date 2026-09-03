import { SupplierListingDetailView } from "@/features/supplier-listings/supplier-listing-detail.view";

type PageProps = {
  params: Promise<{ slug: string; listingId: string }>;
};

export default async function EquipmentSupplierListingDetailPage({
  params,
}: PageProps) {
  const { slug, listingId } = await params;
  const id = Number(listingId);
  return <SupplierListingDetailView slug={slug} listingId={id} kind="EQUIPMENT" />;
}
