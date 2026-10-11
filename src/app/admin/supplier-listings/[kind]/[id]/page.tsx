import { notFound } from "next/navigation";

import { AdminSupplierListingDetailPage } from "@/features/admin";
import type { BusinessKind } from "@/features/businesses/business-kind";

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

  return <AdminSupplierListingDetailPage kind={kind} listingId={listingId} />;
}
