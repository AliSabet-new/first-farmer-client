"use client";

import { MapPin } from "lucide-react";

import type { ProductDetail } from "@/features/products/api/product-detail.types";
import { ProductDetailMoreDetails } from "@/features/products/components/product-detail/product-detail-more-details.view";

type ProductDetailDescriptionProps = {
  product: ProductDetail;
  voiceUrl?: string | null;
};

export const ProductDetailDescription = ({
  product,
  voiceUrl = null,
}: ProductDetailDescriptionProps) => {
  const hasDescription = Boolean(product.description);
  const hasAddress = Boolean(product.address || product.district);

  return (
    <section className="mt-2 space-y-2 px-1 py-1">
      {hasDescription ? (
        <div>
          <p className="mb-2 font-bold text-neutral-800">توضیحات:</p>
          <p className="whitespace-pre-line text-justify text-sm text-neutral-800">
            {product.description}
          </p>
        </div>
      ) : null}

      {hasAddress ? (
        <div className="border-t pt-4">
          <h2 className="mb-2 text-sm font-bold text-gray-900">آدرس</h2>
          <p className="inline-flex items-start gap-2 text-sm leading-7 text-gray-700">
            <MapPin className="mt-1 h-4 w-4 shrink-0 text-gray-400" />
            <span>{[product.district, product.address].filter(Boolean).join("، ")}</span>
          </p>
        </div>
      ) : null}

      <ProductDetailMoreDetails voiceUrl={voiceUrl} />
    </section>
  );
};
