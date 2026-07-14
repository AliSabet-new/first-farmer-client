"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api-client";

import { businessKeys } from "@/features/businesses/api/use-my-business.api";
import type { ApiResponse, ProductOffer } from "@/features/businesses/types";

export const productOfferKeys = {
  all: ["product-offers"] as const,
  mine: () => [...productOfferKeys.all, "mine"] as const,
};

export const useMyProductOffers = (enabled = true) => {
  return useQuery({
    queryKey: productOfferKeys.mine(),
    enabled,
    queryFn: async () => {
      const response = await api.get<ApiResponse<ProductOffer[]>>("/product-offers/mine");
      return response.data ?? [];
    },
    staleTime: 30_000,
  });
};

export type CreateProductOfferPayload = {
  catalogProductId: number;
  title?: string;
  description?: string;
  price: number;
  unit: string;
  quantityAvailable?: number;
  minOrderQty?: number;
};

export const useCreateProductOffer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateProductOfferPayload) => {
      const response = await api.post<ApiResponse<ProductOffer>, CreateProductOfferPayload>(
        "/product-offers",
        { body: payload },
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("پیشنهاد محصول ثبت شد");
      queryClient.invalidateQueries({ queryKey: productOfferKeys.all });
      queryClient.invalidateQueries({ queryKey: businessKeys.all });
    },
    onError: (error: Error) => toast.error(error.message || "ثبت پیشنهاد ناموفق بود"),
  });
};

export type UpdateProductOfferPayload = Partial<CreateProductOfferPayload> & {
  status?: "ACTIVE" | "INACTIVE";
};

export const useUpdateProductOffer = (offerId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateProductOfferPayload) => {
      const response = await api.patch<ApiResponse<ProductOffer>, UpdateProductOfferPayload>(
        `/product-offers/${offerId}`,
        { body: payload },
      );
      return response.data;
    },
    onSuccess: () => {
      toast.success("پیشنهاد به‌روزرسانی شد");
      queryClient.invalidateQueries({ queryKey: productOfferKeys.all });
    },
    onError: (error: Error) => toast.error(error.message || "به‌روزرسانی ناموفق بود"),
  });
};

export const useDeleteProductOffer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (offerId: number) => {
      await api.delete(`/product-offers/${offerId}`);
    },
    onSuccess: () => {
      toast.success("پیشنهاد حذف شد");
      queryClient.invalidateQueries({ queryKey: productOfferKeys.all });
    },
    onError: (error: Error) => toast.error(error.message || "حذف ناموفق بود"),
  });
};
