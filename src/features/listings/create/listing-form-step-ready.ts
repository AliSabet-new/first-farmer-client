import type { CreateAdFormValues, CreateAdStepId } from "@/features/ads/create/api/create-ad.schema";
import type {
  CreateProductFormValues,
  CreateProductStepId,
} from "@/features/products/create/api/create-product.schema";
import {
  HARVEST_WINDOW_DAYS_MAX,
  HARVEST_WINDOW_DAYS_MIN,
  usesHarvestWindow,
} from "@/features/products/utils/product-listing-expiry";
import {
  isHarvestDateRequiredForProcessStatus,
  isMapRequiredForProcessStatus,
} from "@/features/products/utils/process-status";

/** Sync check used to disable Next/Submit until required fields on the current step are filled. */
export function isAdStepReady(
  stepId: CreateAdStepId,
  values: CreateAdFormValues,
  galleryCount: number,
): boolean {
  switch (stepId) {
    case "media":
      return galleryCount >= 1;
    case "details":
      return (
        values.title.trim().length >= 3 &&
        values.categoryId > 0 &&
        Boolean(values.listingType) &&
        values.description.trim().length >= 10
      );
    case "pricing":
      return values.isNegotiable || (typeof values.price === "number" && values.price > 0);
    case "location":
      return values.provinceId > 0 && values.cityId > 0;
    default:
      return false;
  }
}

export function isProductStepReady(
  stepId: CreateProductStepId,
  values: CreateProductFormValues,
  galleryCount: number,
): boolean {
  switch (stepId) {
    case "media":
      return galleryCount >= 1;
    case "details": {
      if (
        values.title.trim().length < 3 ||
        values.categoryId <= 0 ||
        values.description.trim().length < 10 ||
        !values.processStatus
      ) {
        return false;
      }
      if (
        isHarvestDateRequiredForProcessStatus(values.processStatus) &&
        !values.harvestedAt
      ) {
        return false;
      }
      if (usesHarvestWindow(values.processStatus)) {
        const days = values.harvestWindowDays;
        if (
          days == null ||
          days < HARVEST_WINDOW_DAYS_MIN ||
          days > HARVEST_WINDOW_DAYS_MAX
        ) {
          return false;
        }
      }
      return true;
    }
    case "pricing": {
      const weightOk = typeof values.weight === "number" && values.weight > 0;
      if (!weightOk) return false;
      return values.isNegotiable || (typeof values.price === "number" && values.price > 0);
    }
    case "location": {
      if (values.provinceId <= 0 || values.cityId <= 0) {
        return false;
      }
      if (
        isMapRequiredForProcessStatus(values.processStatus) &&
        (values.latitude == null || values.longitude == null)
      ) {
        return false;
      }
      return true;
    }
    default:
      return false;
  }
}
