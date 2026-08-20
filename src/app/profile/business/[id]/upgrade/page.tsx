import { notFound } from "next/navigation";

// Hidden until business APIs are ready
// import { ListingUpgradePageView } from "@/features/profile/listings/promotion/components/listing-upgrade-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProfileBusinessUpgradePage({ params }: PageProps) {
  await params;
  notFound();
  // const { id } = await params;
  // return <ListingUpgradePageView kind="business" listingId={Number(id)} />;
}
