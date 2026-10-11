import { notFound } from "next/navigation";

import type { BusinessKind } from "@/features/businesses/business-kind";
import { SupplierProductCreatePageView } from "@/features/supplier-products/create/supplier-product-create-page.view";

type PageProps = {
  params: Promise<{ kind: string; id: string }>;
};

const isKind = (value: string): value is BusinessKind =>
  value === "PRODUCT" || value === "INPUTS" || value === "EQUIPMENT";

export default async function Page({ params }: PageProps) {
  const { kind, id } = await params;
  const listingId = Number(id);
  if (!isKind(kind) || !Number.isFinite(listingId) || listingId <= 0) {
    notFound();
  }

  return (
    <SupplierProductCreatePageView asAdmin editProductId={listingId} kind={kind} />
  );
}
