"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { api } from "@/lib/api-client";

export const useDeleteMyProduct = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async (productId: number) => {
      return api.delete(`/owner-products/${productId}`);
    },
    onSuccess: () => {
      toast.success("محصول با موفقیت حذف شد");
      queryClient.invalidateQueries({ queryKey: ["profile", "my-products"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      router.push("/profile/products");
    },
    onError: (error: Error) => {
      toast.error(error.message || "حذف محصول انجام نشد");
    },
  });
};

export const useDeleteMyAd = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async (adId: number) => {
      return api.delete(`/classified-listings/${adId}`);
    },
    onSuccess: () => {
      toast.success("آگهی با موفقیت حذف شد");
      queryClient.invalidateQueries({ queryKey: ["profile", "my-ads"] });
      queryClient.invalidateQueries({ queryKey: ["profile"] });
      router.push("/profile/ads");
    },
    onError: (error: Error) => {
      toast.error(error.message || "حذف آگهی انجام نشد");
    },
  });
};
