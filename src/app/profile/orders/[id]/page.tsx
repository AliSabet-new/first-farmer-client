import { SupplyOrderContractPageView } from "@/features/marketplace/supply-order-contract-page.view";
import { parseSupplyStack } from "@/features/marketplace/marketplace-urls.utils";

type PageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ role?: string; stack?: string }>;
};

export default async function ProfileOrderContractPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const { role, stack } = await searchParams;
  return (
    <SupplyOrderContractPageView
      orderId={Number(id)}
      role={role === "supplier" ? "supplier" : "buyer"}
      stack={parseSupplyStack(stack)}
    />
  );
}
