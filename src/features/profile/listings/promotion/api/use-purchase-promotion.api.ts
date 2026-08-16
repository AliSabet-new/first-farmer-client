"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api-client";

import type {
  ListingPromotionEntity,
  ListingPromotionType,
} from "@/features/profile/listings/manage/listing-manage.types";

type PurchasePromotionBody = {
  type: ListingPromotionType;
  discountPercent?: number;
  specialSaleDays?: number;
  promotionStyleBadge?: string;
};

type PurchasePromotionResponse = {
  status: string;
  message: string;
  data?: {
    outcome?: "WALLET_PAID" | "GATEWAY_REDIRECT";
    walletBalance?: number;
    token?: string;
    gatewayUrl?: string;
    paymentPublicId?: string;
    amount?: number;
    shortfall?: number;
    requiredAmount?: number;
  };
};

export const usePurchasePromotion = (
  entity: ListingPromotionEntity,
  listingId: number,
  onSuccess?: () => void,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (body: PurchasePromotionBody) => {
      return api.post<PurchasePromotionResponse, PurchasePromotionBody>(
        `/listing-promotions/${entity}/${listingId}/purchase`,
        { body },
      );
    },
    onSuccess: (response) => {
      const data = response.data;
      if (data?.outcome === "GATEWAY_REDIRECT" && data.gatewayUrl) {
        window.location.assign(data.gatewayUrl);
        return;
      }

      toast.success(response.message || "ارتقاء با موفقیت انجام شد");
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      queryClient.invalidateQueries({ queryKey: ["listing-promotions"] });
      queryClient.invalidateQueries({ queryKey: ["businesses"] });
      queryClient.invalidateQueries({ queryKey: ["equipment"] });
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "پرداخت ارتقاء انجام نشد");
    },
  });
};
