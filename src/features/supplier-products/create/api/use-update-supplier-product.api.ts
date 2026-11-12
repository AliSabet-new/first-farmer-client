"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { apiForm } from "@/lib/api-client";
import { businessKeys } from "@/features/businesses/api/use-my-business.api";
import {
  adminSupplierListingCreatePath,
  listingOwnerPath,
} from "@/features/businesses/api/listing-owner-path";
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

export type UpdateSupplierProductPayload = CreateSupplierProductFormValues & {
  media?: File[];
  keptMediaIds?: number[];
  videoPublicId?: string | null;
  clearVideo?: boolean;
  businessId?: number;
  kind?: BusinessKind;
  /** Admin edit of a supplier listing. Approval is left unchanged. */
  asAdmin?: boolean;
  /** When true, clears capacity fields on the server. */
  clearCapacity?: boolean;
  clearBasePrice?: boolean;
  clearDiscount?: boolean;
  clearCatalogProduct?: boolean;
};

const appendIfPresent = (
  formData: FormData,
  key: string,
  value: string | number | boolean | null | undefined,
) => {
  if (value === undefined || value === null || value === "") return;
  formData.append(key, String(value));
};

export const useUpdateSupplierProduct = (productId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: UpdateSupplierProductPayload) => {
      const formData = new FormData();
      formData.append("title", payload.title);
      formData.append("unit", payload.priceUnit);
      formData.append("priceUnit", payload.priceUnit);
      formData.append("minOrderUnit", payload.minOrderUnit);
      formData.append("status", payload.status);
      formData.append("availabilityStatus", payload.availabilityStatus);
      formData.append("description", payload.description?.trim() ?? "");
      formData.append("capacityNotes", payload.capacityNotes?.trim() ?? "");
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
        appendIfPresent(formData, "itemCondition", payload.itemCondition);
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
        appendIfPresent(formData, "categoryId", payload.categoryId);
        appendIfPresent(formData, "variety", payload.variety);
        appendIfPresent(formData, "grade", payload.grade);
        appendIfPresent(formData, "originRegion", payload.originRegion);
        formData.append("moistureNotes", payload.moistureNotes?.trim() ?? "");
        formData.append(
          "seasonalityNotes",
          payload.seasonalityNotes?.trim() ?? "",
        );
        formData.append("packagingNotes", payload.packagingNotes?.trim() ?? "");
      }
      appendIfPresent(formData, "minOrderQty", payload.minOrderQty);
      appendIfPresent(formData, "buyUrl", payload.buyUrl);

      if (payload.clearBasePrice) {
        formData.append("basePrice", "null");
      } else {
        appendIfPresent(formData, "basePrice", payload.basePrice);
      }

      if (payload.clearDiscount || payload.clearBasePrice) {
        formData.append("discount", "null");
      } else {
        appendIfPresent(formData, "discount", payload.discount);
      }

      if (payload.clearCapacity) {
        formData.append("capacityAmount", "null");
      } else {
        appendIfPresent(formData, "capacityAmount", payload.capacityAmount);
        appendIfPresent(formData, "capacityUnit", payload.capacityUnit);
        appendIfPresent(formData, "capacityPeriod", payload.capacityPeriod);
      }

      if (payload.keptMediaIds !== undefined) {
        formData.append("keptMediaIds", JSON.stringify(payload.keptMediaIds));
      }

      for (const file of payload.media ?? []) {
        formData.append("media", file);
      }
      if (payload.clearVideo) {
        formData.append("clearVideo", "true");
      } else if (payload.videoPublicId !== undefined) {
        appendIfPresent(formData, "videoPublicId", payload.videoPublicId);
      }

      const kind = payload.kind ?? "PRODUCT";
      const path = payload.asAdmin
        ? `${adminSupplierListingCreatePath(kind)}/${productId}`
        : `${listingOwnerPath(kind)}/${productId}`;
      return apiForm.patch(path, {
        body: formData,
      });
    },
    onSuccess: (_data, payload) => {
      toast.success(
        payload.kind === "INPUTS"
          ? "نهاده به‌روزرسانی شد"
          : payload.kind === "EQUIPMENT"
            ? "تجهیزات به‌روزرسانی شد"
            : "محصول به‌روزرسانی شد",
      );
      void queryClient.invalidateQueries({ queryKey: businessKeys.all });
      void queryClient.invalidateQueries({ queryKey: listingKeys.all });
      void queryClient.invalidateQueries({ queryKey: supplierProductKeys.all });
      void queryClient.invalidateQueries({
        queryKey: supplierProductKeys.mineOne(productId),
      });
      if (payload.asAdmin) {
        void queryClient.invalidateQueries({ queryKey: ["admin", "supplier-listings"] });
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || "ویرایش انجام نشد");
    },
  });
};
