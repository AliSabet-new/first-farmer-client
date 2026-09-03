import { SupplyRequestPromotePageView } from "@/features/marketplace/supply-request-promote-page.view";
import { parseSupplyStack } from "@/features/marketplace/marketplace-urls.utils";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ stack?: string }>;
};

export default async function ProfileRequestPromotePage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { stack } = await searchParams;
  return (
    <SupplyRequestPromotePageView
      requestId={Number(id)}
      stack={parseSupplyStack(stack)}
    />
  );
}
