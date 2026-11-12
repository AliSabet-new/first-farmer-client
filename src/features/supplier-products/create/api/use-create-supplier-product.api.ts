"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiForm } from "@/lib/api-client";
import { businessKeys } from "@/features/businesses/api/use-my-business.api";
import { listingOwnerPath, adminSupplierListingCreatePath } from "@/features/businesses/api/listing-owner-path";
import { listingKeys } from "@/features/businesses/api/use-my-listings.api";
import type { BusinessKind } from "@/features/businesses/business-kind";
import type { CreateSupplierProductFormValues } from "@/features/supplier-products/create/api/create-supplier-product.schema";
import {
  pickEquipmentSpecs,
  pickInputsSpecs,
  type EquipmentListingSpecs,
  type InputsListingSpecs,
} from "@/features/supplier-products/create/api/create-supplier-product.schema";
import type {
  EquipmentActivityCategory,
  InputsActivityCategory,
} from "@/features/suppliers/apply/supplier-apply.constants";
import { supplierProductKeys } from "@/features/supplier-products/api/supplier-product.keys";

export type CreateSupplierProductPayload = CreateSupplierProductFormValues & {
  media: File[];
  videoPublicId?: string | null;
  businessId?: number;
  kind?: BusinessKind;
  asAdmin?: boolean;
};

type CreateSupplierProductResponse = {
  status: "success" | "error";
  message: string;
  data?: { id: number; businessId?: number };
};

const appendIfPresent = (
  formData: FormData,
  key: string,
  value: string | number | boolean | null | undefined,
) => {
  if (value === undefined || value === null || value === "") return;
  formData.append(key, String(value));
};

export const useCreateSupplierProduct = () => {
  const queryClient = useQueryClient();

  return useMutation<
    CreateSupplierProductResponse,
    Error,
    CreateSupplierProductPayload
  >({
    mutationFn: async (payload) => {
      const formData = new FormData();
      formData.append("title", payload.title);
      formData.append("unit", payload.priceUnit);
      formData.append("priceUnit", payload.priceUnit);
      formData.append("minOrderUnit", payload.minOrderUnit);
      formData.append("status", payload.status);
      formData.append("availabilityStatus", payload.availabilityStatus);
      appendIfPresent(formData, "description", payload.description);
      if (payload.kind !== "INPUTS" && payload.kind !== "EQUIPMENT") {
        appendIfPresent(formData, "categoryId", payload.categoryId);
      }
      appendIfPresent(formData, "basePrice", payload.basePrice);
      appendIfPresent(formData, "discount", payload.discount);
      appendIfPresent(formData, "minOrderQty", payload.minOrderQty);
      appendIfPresent(formData, "capacityAmount", payload.capacityAmount);
      appendIfPresent(formData, "capacityUnit", payload.capacityUnit);
      appendIfPresent(formData, "capacityPeriod", payload.capacityPeriod);
      appendIfPresent(formData, "capacityNotes", payload.capacityNotes);
      appendIfPresent(formData, "buyUrl", payload.buyUrl);

      if (payload.kind === "INPUTS") {
        appendIfPresent(formData, "activityCategory", payload.activityCategory);
        appendIfPresent(formData, "brand", payload.brand);
        appendIfPresent(formData, "originType", payload.originType);
        appendIfPresent(formData, "originCountry", payload.originCountry);
        appendIfPresent(formData, "itemCondition", payload.itemCondition);
        appendIfPresent(formData, "packSize", payload.packSize);
        formData.append(
          "specs",
          JSON.stringify(
            pickInputsSpecs(
              payload.activityCategory as InputsActivityCategory | "" | undefined,
              payload.specs as Partial<InputsListingSpecs>,
            ),
          ),
        );
      } else if (payload.kind === "EQUIPMENT") {
        appendIfPresent(formData, "activityCategory", payload.activityCategory);
        appendIfPresent(formData, "brand", payload.brand);
        appendIfPresent(formData, "originType", payload.originType);
        appendIfPresent(formData, "originCountry", payload.originCountry);
        appendIfPresent(formData, "packSize", payload.packSize);
        formData.append("itemCondition", "NEW");
        formData.append(
          "specs",
          JSON.stringify(
            pickEquipmentSpecs(
              payload.activityCategory as EquipmentActivityCategory | "" | undefined,
              payload.specs as Partial<EquipmentListingSpecs>,
            ),
          ),
        );
      } else {
        appendIfPresent(formData, "variety", payload.variety);
        appendIfPresent(formData, "grade", payload.grade);
        appendIfPresent(formData, "originRegion", payload.originRegion);
        appendIfPresent(formData, "moistureNotes", payload.moistureNotes);
        appendIfPresent(formData, "seasonalityNotes", payload.seasonalityNotes);
        appendIfPresent(formData, "packagingNotes", payload.packagingNotes);
      }

      for (const file of payload.media) {
        formData.append("media", file);
      }
      appendIfPresent(
        formData,
        "videoPublicId",
        payload.videoPublicId ?? undefined,
      );

      const kind = payload.kind ?? "PRODUCT";
      if (payload.asAdmin) {
        if (!payload.businessId) {
          throw new Error("تأمین‌کننده انتخاب نشده است.");
        }
        formData.append("businessId", String(payload.businessId));
        return apiForm.post<CreateSupplierProductResponse>(
          adminSupplierListingCreatePath(kind),
          { body: formData },
        );
      }

      return apiForm.post<CreateSupplierProductResponse>(
        listingOwnerPath(kind),
        {
          body: formData,
        },
      );
    },
    onSuccess: (data, payload) => {
      if (data.status === "success") {
        toast.success(
          payload.kind === "INPUTS"
            ? "نهاده ثبت شد"
            : payload.kind === "EQUIPMENT"
              ? "تجهیزات ثبت شد"
              : data.message || "محصول ثبت شد",
        );
        void queryClient.invalidateQueries({ queryKey: businessKeys.all });
        void queryClient.invalidateQueries({ queryKey: listingKeys.all });
        void queryClient.invalidateQueries({
          queryKey: supplierProductKeys.all,
        });
        if (payload.asAdmin) {
          void queryClient.invalidateQueries({ queryKey: ["admin", "businesses"] });
        }
        return;
      }
      toast.error(data.message);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
};
