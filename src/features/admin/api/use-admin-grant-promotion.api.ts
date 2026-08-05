"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api-client";

import type {
  ListingPromotionEntity,
  ListingPromotionType,
} from "@/features/profile/listings/manage/listing-manage.types";

type GrantPromotionBody = {
  clearPromotion?: boolean;
  clearDiscount?: boolean;
  type?: ListingPromotionType;
  discountPercent?: number;
  specialSaleDays?: number;
  promotionStyleBadge?: string | null;
};

export const useAdminGrantPromotion = (
  entity: ListingPromotionEntity,
  listingId: number,
  invalidateKeys: string[][] = [],
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: GrantPromotionBody) =>
      api.post<{ status: string; message: string }, GrantPromotionBody>(
        `/admin/promotions/${entity}/${listingId}/grant`,
        { body },
      ),
    onSuccess: (response) => {
      toast.success(response.message || "ارتقاء اعمال شد");
      queryClient.invalidateQueries({ queryKey: ["admin"] });
      queryClient.invalidateQueries({ queryKey: ["businesses"] });
      queryClient.invalidateQueries({ queryKey: ["equipment"] });
      invalidateKeys.forEach((key) => {
        queryClient.invalidateQueries({ queryKey: key });
      });
    },
    onError: (error: Error) => {
      toast.error(error.message || "اعمال ارتقاء انجام نشد");
    },
  });
};
