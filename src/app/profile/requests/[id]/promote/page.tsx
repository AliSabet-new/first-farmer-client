import { SupplyRequestPromotePageView } from "@/features/marketplace/supply-request-promote-page.view";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProfileRequestPromotePage({ params }: PageProps) {
  const { id } = await params;
  return <SupplyRequestPromotePageView requestId={Number(id)} />;
}
