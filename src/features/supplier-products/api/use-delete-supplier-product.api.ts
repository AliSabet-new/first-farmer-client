"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { api } from "@/lib/api-client";
import {
  buildBusinessManageHref,
  type BusinessKind,
} from "@/features/businesses/business-kind";
import { listingOwnerPath } from "@/features/businesses/api/listing-owner-path";
import { listingKeys } from "@/features/businesses/api/use-my-listings.api";
import { businessKeys } from "@/features/businesses/api/use-my-business.api";
import { supplierProductKeys } from "@/features/supplier-products/api/supplier-product.keys";

type DeleteSupplierProductOptions = {
  kind: BusinessKind;
  businessId: number;
  redirectOnSuccess?: boolean;
};

export const useDeleteSupplierProduct = ({
  kind,
  businessId,
  redirectOnSuccess = false,
}: DeleteSupplierProductOptions) => {
  const queryClient = useQueryClient();
  const router = useRouter();
  const noun = kind === "INPUTS" ? "نهاده" : "محصول";

  return useMutation({
    mutationFn: async (listingId: number) => {
      return api.delete(`${listingOwnerPath(kind)}/${listingId}`);
    },
    onSuccess: (_data, listingId) => {
      toast.success(`${noun} حذف شد`);
      void queryClient.invalidateQueries({ queryKey: businessKeys.all });
      void queryClient.invalidateQueries({ queryKey: listingKeys.all });
      void queryClient.invalidateQueries({ queryKey: supplierProductKeys.all });
      void queryClient.removeQueries({
        queryKey: supplierProductKeys.mineOne(listingId, kind),
      });
      if (redirectOnSuccess) {
        router.push(buildBusinessManageHref(businessId, kind, "catalog"));
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || `حذف ${noun} انجام نشد`);
    },
  });
};
