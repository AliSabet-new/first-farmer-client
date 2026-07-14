import { Suspense } from "react";
import { Loader2 } from "lucide-react";

import { ProductCreatePageView } from "@/features/products/create/product-create-page.view";

const ProductCreatePage = () => {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-dvh max-w-md items-center justify-center">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      }
    >
      <ProductCreatePageView />
    </Suspense>
  );
};

export default ProductCreatePage;
