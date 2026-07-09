"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { API_URL } from "@/constants";
import { apiRequest } from "@/lib/api-request";

import type { ListingActiveStatus } from "@/features/profile/listings/profile-listings.types";

type ListingVisibilityResponse = {
  status: string;
  message: string;
};

const resourceForKind = (kind: "products" | "ads") =>
  kind === "ads" ? "classified-listings" : "owner-products";

export const useListingVisibility = (kind: "products" | "ads", listingId: number) => {
  const queryClient = useQueryClient();
  const resource = resourceForKind(kind);

  return useMutation({
    mutationFn: async (status: ListingActiveStatus) => {
      if (!API_URL) throw new Error("آدرس API تنظیم نشده است");

      return apiRequest<{ status: ListingActiveStatus }, ListingVisibilityResponse>(
        `${API_URL}/${resource}/${listingId}/visibility`,
        "PATCH",
        { status },
      );
    },
    onSuccess: async (_data, status) => {
      toast.success(status === "ACTIVE" ? "آیتم فعال شد" : "آیتم غیرفعال شد");
      await queryClient.invalidateQueries({ queryKey: ["profile", kind === "ads" ? "my-ads" : "my-products"] });
      await queryClient.invalidateQueries({
        queryKey: ["profile", kind === "ads" ? "my-ad" : "my-product", listingId],
      });
    },
    onError: (error) => {
      toast.error(error instanceof Error ? error.message : "تغییر وضعیت ناموفق بود");
    },
  });
};
