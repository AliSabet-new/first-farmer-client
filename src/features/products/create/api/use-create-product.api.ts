import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiForm } from "@/lib/api-client";

import type { CreateProductFormValues } from "@/features/products/create/api/create-product.schema";

export type CreateProductPayload = CreateProductFormValues & {
  media: File[];
  videoPublicId?: string | null;
};

type CreateProductResponse = {
  status: "success" | "error";
  message: string;
  data?: {
    id: number;
  };
};

const appendIfPresent = (formData: FormData, key: string, value: string | number | boolean | undefined) => {
  if (value === undefined || value === "") return;
  formData.append(key, String(value));
};

export const useCreateProduct = () => {
  return useMutation<CreateProductResponse, Error, CreateProductPayload>({
    mutationFn: async (payload) => {
      const formData = new FormData();

      formData.append("title", payload.title);
      formData.append("phone", payload.phone);
      formData.append("categoryId", String(payload.categoryId));
      formData.append("cityId", String(payload.cityId));
      formData.append("price", String(payload.price));
      formData.append("isFixedPrice", String(payload.isFixedPrice));
      formData.append("isExchangeable", String(payload.isExchangeable));

      appendIfPresent(formData, "description", payload.description);
      appendIfPresent(formData, "weight", payload.weight);
      appendIfPresent(formData, "discount", payload.discount);
      appendIfPresent(formData, "latitude", payload.latitude);
      appendIfPresent(formData, "longitude", payload.longitude);
      appendIfPresent(formData, "address", payload.address);
      appendIfPresent(formData, "district", payload.district);
      appendIfPresent(formData, "plantedAt", payload.plantedAt);
      appendIfPresent(formData, "harvestedAt", payload.harvestedAt);
      appendIfPresent(formData, "videoPublicId", payload.videoPublicId ?? undefined);

      for (const file of payload.media) {
        formData.append("media", file);
      }

      return apiForm.post<CreateProductResponse>("/owner-products", { body: formData });
    },
    onSuccess: (data) => {
      if (data.status === "success") {
        toast.success(data.message || "محصول با موفقیت ثبت شد");
        return;
      }
      toast.error(data.message);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};
