import { ListingUpgradePageView } from "@/features/profile/listings/promotion/components/listing-upgrade-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProfileProductUpgradePage({ params }: PageProps) {
  const { id } = await params;
  return <ListingUpgradePageView kind="products" listingId={Number(id)} />;
}
