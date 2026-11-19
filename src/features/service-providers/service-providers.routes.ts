import {
  SERVICE_CATEGORY_CONFIG,
  isServiceCategoryPhase0,
  type ServiceCategoryPhase0,
  serviceCategoryFromSlug,
} from "@/features/service-providers/service-category.registry";
import type { ServiceRequestKind } from "@/features/service-providers/types";

export const SERVICE_PROVIDERS_HUB_PATH = "/service-providers";
export const PROFILE_SERVICE_PATH = "/profile/service";
export const PROFILE_SERVICE_MANAGE_PATH = "/profile/service/manage";
export const PROFILE_SERVICE_COMPLETE_PATH = "/profile/service/complete";

export const serviceCompletePath = () => PROFILE_SERVICE_COMPLETE_PATH;
export const SERVICE_PROVIDERS_APPLY_PATH = `${SERVICE_PROVIDERS_HUB_PATH}?apply=service`;

export const serviceListPath = (category: ServiceCategoryPhase0) =>
  SERVICE_CATEGORY_CONFIG[category].listHref;

export const serviceMapPath = (
  category: ServiceCategoryPhase0,
  focusId?: number | null,
) => {
  const base = SERVICE_CATEGORY_CONFIG[category].mapHref;
  if (focusId != null && focusId > 0) return `${base}?focus=${focusId}`;
  return base;
};

/** Map with locked direct-request flow (farm pick for LIVE categories). */
export const serviceMapLockedRequestPath = (
  category: ServiceCategoryPhase0,
  opts: { serviceProfileId: number; providerName?: string | null },
) => {
  const params = new URLSearchParams();
  params.set("focus", String(opts.serviceProfileId));
  params.set("lockRequest", "1");
  const name = opts.providerName?.trim();
  if (name) params.set("providerName", name);
  return `${SERVICE_CATEGORY_CONFIG[category].mapHref}?${params.toString()}`;
};

export const serviceApplyPath = (category: ServiceCategoryPhase0) =>
  SERVICE_CATEGORY_CONFIG[category].applyHref;

/** @deprecated Offering detail removed — redirects to category list */
export const serviceOfferingDetailPath = (
  category: ServiceCategoryPhase0,
  _offeringId?: number,
) => serviceListPath(category);

export type ServiceManageTab = "requests" | "calendar" | "location";

export const serviceManagePath = (
  category: ServiceCategoryPhase0,
  tab?: ServiceManageTab | "inquiries",
) => {
  const params = new URLSearchParams();
  params.set("category", category);
  // Legacy "inquiries" tab merged into "requests"
  const normalized =
    tab === "inquiries" ? "requests" : tab;
  if (normalized) params.set("tab", normalized);
  return `${PROFILE_SERVICE_MANAGE_PATH}?${params.toString()}`;
};

export const serviceEditPath = (category?: ServiceCategoryPhase0) => {
  if (!category) return "/profile/service/edit";
  return `/profile/service/edit?category=${category}`;
};

export const serviceManageRatesPath = (category?: ServiceCategoryPhase0) => {
  const base = `/me/service/rates`;
  if (!category) return base;
  return `${base}?category=${category}`;
};

/** @deprecated Prefer serviceManageRatesPath */
export const serviceManageOfferingsPath = (
  _serviceProfileId?: number,
  category?: ServiceCategoryPhase0,
) => serviceManageRatesPath(category);

export const serviceManagePresencePath = (
  _serviceProfileId?: number,
  category?: ServiceCategoryPhase0,
) => {
  const base = `/me/service/presence`;
  if (!category) return base;
  return `${base}?category=${category}`;
};

export const serviceManageCalendarPath = (
  _serviceProfileId?: number,
  category?: ServiceCategoryPhase0,
) => {
  if (category) return serviceManagePath(category, "calendar");
  return PROFILE_SERVICE_PATH;
};

export const serviceJobsPath = (
  tab?: "mine" | "incoming",
  category?: ServiceCategoryPhase0,
) => {
  // Provider inbox lives only in the service manage dashboard.
  if (tab === "incoming") {
    return category ? serviceManagePath(category, "requests") : PROFILE_SERVICE_PATH;
  }
  // Farmer mine list — dedicated service requests page.
  const params = new URLSearchParams();
  if (category) params.set("category", category);
  const qs = params.toString();
  return qs ? `/profile/requests/service?${qs}` : "/profile/requests/service";
};

export const serviceJobDetailPath = (id: number) => `/services/jobs/${id}`;

export const serviceProviderPublicPath = (slug: string) =>
  `/service-providers/${encodeURIComponent(slug)}`;

/** Legacy alias — redirects to service hub / manage. */
export const serviceManageRequestsPath = (category?: ServiceCategoryPhase0) =>
  category ? serviceManagePath(category) : PROFILE_SERVICE_PATH;

export const serviceRequestPath = (
  category: ServiceCategoryPhase0,
  opts?: {
    targetServiceProfileId?: number | null;
    /** @deprecated Prefer targetServiceProfileId */
    targetBusinessId?: number | null;
    targetOfferingId?: number | null;
    title?: string | null;
    windowFrom?: string | null;
    windowTo?: string | null;
    /** Prefill job location on the request form (from map farm pin). */
    latitude?: number | null;
    longitude?: number | null;
    /** Display name for locked (direct) provider on the request form. */
    providerName?: string | null;
    /** Prefill create form from an existing job (`again` query). */
    againRequestId?: number | null;
    intent?: string | null;
    crop?: string | null;
    variety?: string | null;
    quantity?: string | number | null;
    unit?: string | null;
    inventoryId?: number | null;
    capacityId?: number | null;
    supply?: string | null;
    /** Order a product already listed on the greenhouse, not a future production request. */
    stock?: boolean | null;
    /** @deprecated Ignored — targeting is optional on one request shape */
    kind?: ServiceRequestKind;
    /** @deprecated Ignored */
    visibility?: "OPEN" | "DIRECT";
  },
) => {
  const base = `/services/${SERVICE_CATEGORY_CONFIG[category].slug}/request`;
  const params = new URLSearchParams();

  const targetId = opts?.targetServiceProfileId ?? opts?.targetBusinessId ?? null;
  if (targetId != null && targetId > 0) {
    params.set("serviceProfileId", String(targetId));
  }
  if (opts?.targetOfferingId != null && opts.targetOfferingId > 0) {
    params.set("offeringId", String(opts.targetOfferingId));
  }
  const title = opts?.title?.trim();
  if (title) params.set("title", title);
  if (opts?.windowFrom) params.set("from", opts.windowFrom);
  if (opts?.windowTo) params.set("to", opts.windowTo);
  const providerName = opts?.providerName?.trim();
  if (providerName && targetId != null && targetId > 0) {
    params.set("providerName", providerName);
  }
  if (
    opts?.latitude != null &&
    opts?.longitude != null &&
    Number.isFinite(opts.latitude) &&
    Number.isFinite(opts.longitude)
  ) {
    params.set("lat", String(opts.latitude));
    params.set("lng", String(opts.longitude));
  }
  if (opts?.againRequestId != null && opts.againRequestId > 0) {
    params.set("again", String(opts.againRequestId));
  }
  const intent = opts?.intent?.trim();
  if (intent) params.set("intent", intent);
  const crop = opts?.crop?.trim().replace(/\u200c/g, "");
  if (crop) params.set("crop", crop);
  const variety = opts?.variety?.trim().replace(/\u200c/g, "");
  if (variety) params.set("variety", variety);
  if (opts?.quantity != null && String(opts.quantity).trim()) {
    params.set("qty", String(opts.quantity).trim());
  }
  const unit = opts?.unit?.trim();
  if (unit) params.set("unit", unit);
  if (opts?.inventoryId != null && opts.inventoryId > 0) {
    params.set("inventoryId", String(opts.inventoryId));
  }
  if (opts?.capacityId != null && opts.capacityId > 0) {
    params.set("capacityId", String(opts.capacityId));
  }
  const supply = opts?.supply?.trim();
  if (supply) params.set("supply", supply);
  if (opts?.stock) params.set("stock", "1");

  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
};

/** Create-form URL that prefills from an existing service request. */
export const serviceRequestAgainPath = (request: {
  id: number;
  category: string;
}) => {
  if (!isServiceCategoryPhase0(request.category)) {
    return SERVICE_PROVIDERS_HUB_PATH;
  }
  return serviceRequestPath(request.category, {
    againRequestId: request.id,
  });
};

export const LEGACY_EQUIPMENT_SERVICE_REDIRECTS: Record<string, string> = {
  "/equipment/drone": "/services/drone",
  "/equipment/drone/map": "/services/drone/map",
  "/equipment/combine": "/services/combine",
  "/equipment/combine/map": "/services/combine/map",
};

export const resolveServiceDefaultBrowseHref = (slug: string) => {
  const config = serviceCategoryFromSlug(slug);
  if (!config) return SERVICE_PROVIDERS_HUB_PATH;
  return config.defaultBrowse === "map" ? config.mapHref : config.listHref;
};
