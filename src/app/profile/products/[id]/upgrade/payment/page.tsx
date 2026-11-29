import { ListingUpgradePaymentPageView } from "@/features/profile/listings/promotion/components/listing-upgrade-payment-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProfileProductUpgradePaymentPage({ params }: PageProps) {
  const { id } = await params;
  return <ListingUpgradePaymentPageView kind="products" listingId={Number(id)} />;
}
