import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { isBusinessKind } from "@/features/businesses/business-kind";
import { SupplierProductCreatePageView } from "@/features/supplier-products/create/supplier-product-create-page.view";

type PageProps = {
  params: Promise<{ productId: string }>;
  searchParams: Promise<{ businessId?: string; kind?: string }>;
};

export default async function SupplierProductEditPage({
  params,
  searchParams,
}: PageProps) {
  const { productId } = await params;
  const { businessId, kind } = await searchParams;
  const parsedBusinessId = businessId ? Number(businessId) : undefined;

  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-dvh max-w-md items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      }
    >
      <SupplierProductCreatePageView
        editProductId={Number(productId)}
        businessId={
          parsedBusinessId != null && Number.isFinite(parsedBusinessId) && parsedBusinessId > 0
            ? parsedBusinessId
            : undefined
        }
        kind={isBusinessKind(kind) ? kind : "PRODUCT"}
      />
    </Suspense>
  );
}
