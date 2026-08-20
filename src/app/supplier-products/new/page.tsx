import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { SupplierProductCreatePageView } from "@/features/supplier-products/create/supplier-product-create-page.view";
import { isBusinessKind } from "@/features/businesses/business-kind";

type PageProps = {
  searchParams: Promise<{ kind?: string }>;
};

const SupplierProductCreatePage = async ({ searchParams }: PageProps) => {
  const { kind } = await searchParams;

  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-dvh max-w-md items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      }
    >
      <SupplierProductCreatePageView kind={isBusinessKind(kind) ? kind : "PRODUCT"} />
    </Suspense>
  );
};

export default SupplierProductCreatePage;
