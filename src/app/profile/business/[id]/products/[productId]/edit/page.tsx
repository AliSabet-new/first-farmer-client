import { redirect } from "next/navigation";

import { isBusinessKind } from "@/features/businesses/business-kind";

type PageProps = {
  params: Promise<{ id: string; productId: string }>;
  searchParams: Promise<{ kind?: string }>;
};

/** Legacy URL — canonical edit route is `/supplier-products/[id]/edit`. */
export default async function ProfileSupplierProductEditRedirect({
  params,
  searchParams,
}: PageProps) {
  const { id, productId } = await params;
  const { kind } = await searchParams;
  const stack = isBusinessKind(kind) ? kind : "PRODUCT";
  const query = new URLSearchParams({
    businessId: id,
    kind: stack,
  });
  redirect(`/supplier-products/${productId}/edit?${query.toString()}`);
}
