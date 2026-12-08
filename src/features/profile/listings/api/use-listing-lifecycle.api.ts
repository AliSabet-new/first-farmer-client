"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { api } from "@/lib/api-client";

const resourceForKind = (kind: "products" | "ads") =>
  kind === "ads" ? "classified-listings" : "owner-products";

const entityForKind = (kind: "products" | "ads") => (kind === "ads" ? "آگهی" : "محصول");

export const useListingLifecycle = (kind: "products" | "ads", listingId: number) => {
  const queryClient = useQueryClient();
  const resource = resourceForKind(kind);
  const entity = entityForKind(kind);

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ["profile", kind === "ads" ? "my-ads" : "my-products"] });
    await queryClient.invalidateQueries({
      queryKey: ["profile", kind === "ads" ? "my-ad" : "my-product", listingId],
    });
  };

  const renew = useMutation({
    mutationFn: async () => api.post(`/${resource}/${listingId}/renew`),
    onSuccess: async () => {
      toast.success(`${entity} تمدید شد`);
      await invalidate();
    },
    onError: (error: Error) => {
      toast.error(error.message || `تمدید ${entity} انجام نشد`);
    },
  });

  const archive = useMutation({
    mutationFn: async () => api.post(`/${resource}/${listingId}/archive`),
    onSuccess: async () => {
      toast.success(`${entity} آرشیو شد`);
      await invalidate();
    },
    onError: (error: Error) => {
      toast.error(error.message || `آرشیو ${entity} انجام نشد`);
    },
  });

  const unarchive = useMutation({
    mutationFn: async () => api.post(`/${resource}/${listingId}/unarchive`),
    onSuccess: async () => {
      toast.success(`${entity} از آرشیو خارج شد`);
      await invalidate();
    },
    onError: (error: Error) => {
      toast.error(error.message || `خروج از آرشیو انجام نشد`);
    },
  });

  return { renew, archive, unarchive, isPending: renew.isPending || archive.isPending || unarchive.isPending };
};
