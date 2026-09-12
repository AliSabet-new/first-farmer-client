import type { MarketplaceOrder } from "@/features/businesses/types";
import { MARKETPLACE_ORDER_STATUS_LABELS } from "@/features/businesses/utils/marketplace-labels.utils";

export type OrderStatusTone = "neutral" | "success" | "warning" | "danger" | "info";

export const marketplaceOrderStatusTone = (
  status: MarketplaceOrder["status"] | string | null | undefined,
): OrderStatusTone => {
  if (status === "COMPLETED") return "success";
  if (status === "CANCELLED" || status === "PENALIZED" || status === "DISPUTED") return "danger";
  if (
    status === "PENDING_PAYMENT" ||
    status === "AWAITING_FINAL_PAYMENT" ||
    status === "INSPECTION_PENDING" ||
    status === "PAYOUT_PENDING" ||
    status === "INSPECTION_FAILED"
  ) {
    return "warning";
  }
  if (
    status === "ACTIVE" ||
    status === "ACCEPTED" ||
    status === "CONFIRMED" ||
    status === "AWAITING_DELIVERY"
  ) {
    return "info";
  }
  return "neutral";
};

/** Supplier orders-tab badge copy aligned to design reference. */
export const marketplaceOrderCardStatusLabel = (
  status: MarketplaceOrder["status"] | string | null | undefined,
) => {
  if (status === "CANCELLED") return "لغوشده";
  if (status === "COMPLETED") return "تکمیل‌شده و تسویه‌شده";
  if (
    status === "ACTIVE" ||
    status === "ACCEPTED" ||
    status === "CONFIRMED" ||
    status === "AWAITING_DELIVERY"
  ) {
    return "پذیرفته‌شده (در حال تأمین)";
  }
  if (status === "PENDING_PAYMENT") return "در انتظار پرداخت";
  if (status === "AWAITING_FINAL_PAYMENT") return "منتظر پرداخت نهایی";
  if (status == null) return "—";
  return (
    MARKETPLACE_ORDER_STATUS_LABELS[status as MarketplaceOrder["status"]] ??
    String(status)
  );
};

/** Compact status for order detail header. */
export const marketplaceOrderDetailStatusLabel = (
  status: MarketplaceOrder["status"] | string | null | undefined,
) => {
  if (status === "CANCELLED") return "لغوشده";
  if (status === "COMPLETED") return "تکمیل‌شده";
  if (
    status === "ACTIVE" ||
    status === "ACCEPTED" ||
    status === "CONFIRMED" ||
    status === "AWAITING_DELIVERY"
  ) {
    return "در حال انجام";
  }
  return marketplaceOrderCardStatusLabel(status);
};

export const isMarketplaceOrderInProgress = (
  status: MarketplaceOrder["status"] | string | null | undefined,
) =>
  status === "PENDING" ||
  status === "ACCEPTED" ||
  status === "ACTIVE" ||
  status === "CONFIRMED" ||
  status === "AWAITING_DELIVERY" ||
  status === "PENDING_PAYMENT" ||
  status === "AWAITING_FINAL_PAYMENT" ||
  status === "INSPECTION_PENDING" ||
  status === "PAYOUT_PENDING";
