import { ListingUpgradePageView } from "@/features/profile/listings/promotion/components/listing-upgrade-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function EquipmentUpgradePage({ params }: PageProps) {
  const { id } = await params;
  return <ListingUpgradePageView kind="equipment" listingId={Number(id)} />;
}
