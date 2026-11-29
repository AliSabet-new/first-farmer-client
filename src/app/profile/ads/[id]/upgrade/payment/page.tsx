import { ListingUpgradePaymentPageView } from "@/features/profile/listings/promotion/components/listing-upgrade-payment-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProfileAdUpgradePaymentPage({ params }: PageProps) {
  const { id } = await params;
  return <ListingUpgradePaymentPageView kind="ads" listingId={Number(id)} />;
}
