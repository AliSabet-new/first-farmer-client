import type { BusinessKind } from "@/features/businesses/business-kind";
import {
  buildBusinessManageHref,
  type BusinessManageTab,
} from "@/features/businesses/business-kind";
import type { ServiceCategoryPhase0 } from "@/features/service-providers/service-category.registry";

export type SupplyStack = BusinessKind;
export type ContractViewerRole = "buyer" | "supplier";
export type { BusinessManageTab };

/** Farmer request lists: active work vs past outcomes. */
export type ProfileRequestsScope = "active" | "history";

const appendParams = (path: string, params: URLSearchParams) => {
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
};

const serializeStack = (stack?: SupplyStack) => {
  if (stack === "INPUTS") return "INPUTS";
  if (stack === "EQUIPMENT") return "EQUIPMENT";
  return null;
};

export const parseProfileRequestsScope = (
  value: string | null | undefined,
): ProfileRequestsScope => (value === "history" ? "history" : "active");

/** Supply (تأمین) farmer requests — `/profile/requests` */
export const profileSupplyRequestsPath = (opts?: {
  scope?: ProfileRequestsScope;
}) => {
  const params = new URLSearchParams();
  if (opts?.scope === "history") params.set("scope", "history");
  return appendParams("/profile/requests", params);
};

/** Service (خدمت) farmer requests — `/profile/requests/service` */
export const profileServiceRequestsPath = (opts?: {
  scope?: ProfileRequestsScope;
  category?: ServiceCategoryPhase0 | string;
}) => {
  const params = new URLSearchParams();
  if (opts?.scope === "history") params.set("scope", "history");
  if (opts?.category) params.set("category", opts.category);
  return appendParams("/profile/requests/service", params);
};

/**
 * @deprecated Prefer profileSupplyRequestsPath / profileServiceRequestsPath.
 * Still resolves legacy `domain=service` and status/filter query shapes.
 */
export const profileRequestsPath = (opts?: {
  domain?: "supply" | "service";
  scope?: ProfileRequestsScope;
  status?: string;
  filter?: string;
  category?: ServiceCategoryPhase0 | string;
}) => {
  if (opts?.domain === "service") {
    const legacy = opts.filter ?? opts.status;
    const scope: ProfileRequestsScope | undefined =
      opts.scope ??
      (legacy === "COMPLETED" ||
      legacy === "CANCELLED" ||
      legacy === "EXPIRED" ||
      legacy === "CLOSED" ||
      legacy === "history"
        ? "history"
        : legacy
          ? "active"
          : undefined);
    return profileServiceRequestsPath({
      scope,
      category: opts.category,
    });
  }

  const legacy = opts?.status ?? opts?.filter;
  const scope: ProfileRequestsScope | undefined =
    opts?.scope ??
    (legacy === "COMPLETED" ||
    legacy === "CANCELLED" ||
    legacy === "EXPIRED" ||
    legacy === "CLOSED" ||
    legacy === "history"
      ? "history"
      : legacy && legacy !== "all"
        ? "active"
        : undefined);
  return profileSupplyRequestsPath({ scope });
};

export const parseProfileRequestsDomain = (
  value: string | null | undefined,
): "supply" | "service" =>
  value === "service" || value === "خدمت" ? "service" : "supply";

/** PRODUCT is default — serialize INPUTS / EQUIPMENT when needed. */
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
  const stack = serializeStack(opts?.stack);
  if (stack) params.set("stack", stack);
  return appendParams(`/profile/requests/${requestId}`, params);
};

export const buildRequestPromoteHref = (requestId: number, stack?: SupplyStack) => {
  const params = new URLSearchParams();
  const serialized = serializeStack(stack);
  if (serialized) params.set("stack", serialized);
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
  const serialized = serializeStack(opts?.stack);
  if (serialized) params.set("stack", serialized);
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

export const parseSupplyStack = (value: string | null | undefined): SupplyStack => {
  if (value === "INPUTS") return "INPUTS";
  if (value === "EQUIPMENT") return "EQUIPMENT";
  return "PRODUCT";
};

/** Create-form URL that prefills from an existing supply request (`again` query). */
export const supplyRequestAgainPath = (
  requestId: number,
  stack: SupplyStack = "PRODUCT",
) => {
  const base =
    stack === "INPUTS"
      ? "/inputs-suppliers/request"
      : stack === "EQUIPMENT"
        ? "/equipment-suppliers/request"
        : "/product-suppliers/request";
  return `${base}?again=${requestId}`;
};

export const parseBusinessManageTab = (value: string | null | undefined): BusinessManageTab => {
  if (value === "contracts" || value === "catalog" || value === "inquiries") return value;
  return "requests";
};
