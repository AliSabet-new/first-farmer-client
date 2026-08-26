import type { MarketplaceOrder } from "@/features/businesses/types";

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
