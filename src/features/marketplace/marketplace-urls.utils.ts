import type { BusinessKind } from "@/features/businesses/business-kind";
import {
  buildBusinessManageHref,
  type BusinessManageTab,
} from "@/features/businesses/business-kind";

export type SupplyStack = BusinessKind;
export type ContractViewerRole = "buyer" | "supplier";
export type { BusinessManageTab };

const appendParams = (path: string, params: URLSearchParams) => {
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
};

/** PRODUCT is default — only serialize INPUTS (and other flags). */
export const buildRequestDetailHref = (
  requestId: number,
  opts?: {
    stack?: SupplyStack;
    from?: "business";
    fromTab?: BusinessManageTab;
    source?: "inquiry";
  },
) => {
  const params = new URLSearchParams();
  if (opts?.from === "business") params.set("from", "business");
  if (opts?.fromTab && opts.fromTab !== "requests") params.set("fromTab", opts.fromTab);
  if (opts?.source === "inquiry") params.set("source", "inquiry");
  if (opts?.stack === "INPUTS") params.set("stack", "INPUTS");
  return appendParams(`/profile/requests/${requestId}`, params);
};

export const buildRequestPromoteHref = (requestId: number, stack?: SupplyStack) => {
  const params = new URLSearchParams();
  if (stack === "INPUTS") params.set("stack", "INPUTS");
  return appendParams(`/profile/requests/${requestId}/promote`, params);
};

/** Buyer is default — only serialize `role=supplier`. Omit PRODUCT stack. */
export const buildContractDetailHref = (
  orderId: number,
  opts?: {
    role?: ContractViewerRole;
    stack?: SupplyStack;
  },
) => {
  const params = new URLSearchParams();
  if (opts?.role === "supplier") params.set("role", "supplier");
  if (opts?.stack === "INPUTS") params.set("stack", "INPUTS");
  return appendParams(`/profile/orders/${orderId}`, params);
};

export const buildBuyerContractsHref = () => "/profile/orders";

export const buildSupplierContractsHref = (
  businessId: number | null | undefined,
  stack: SupplyStack = "PRODUCT",
) =>
  businessId != null
    ? buildBusinessManageHref(businessId, stack, "contracts")
    : "/profile/business";

export const parseSupplyStack = (value: string | null | undefined): SupplyStack =>
  value === "INPUTS" ? "INPUTS" : "PRODUCT";

export const parseBusinessManageTab = (value: string | null | undefined): BusinessManageTab => {
  if (value === "contracts" || value === "catalog" || value === "inquiries") return value;
  return "requests";
};
