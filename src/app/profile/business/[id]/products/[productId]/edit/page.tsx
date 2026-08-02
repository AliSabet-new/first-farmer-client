import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { SupplierProductCreatePageView } from "@/features/supplier-products/create/supplier-product-create-page.view";

type PageProps = {
  params: Promise<{ id: string; productId: string }>;
};

export default async function ProfileSupplierProductEditPage({
  params,
}: PageProps) {
  const { id, productId } = await params;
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
        businessId={Number(id)}
      />
    </Suspense>
  );
}
