import { ListingUpgradePageView } from "@/features/profile/listings/promotion/components/listing-upgrade-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProfileAdUpgradePage({ params }: PageProps) {
  const { id } = await params;
  return <ListingUpgradePageView kind="ads" listingId={Number(id)} />;
}
