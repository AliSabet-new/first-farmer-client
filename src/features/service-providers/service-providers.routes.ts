import {
  SERVICE_CATEGORY_CONFIG,
  type ServiceCategoryPhase0,
  serviceCategoryFromSlug,
} from "@/features/service-providers/service-category.registry";
import type { ServiceRequestKind } from "@/features/service-providers/types";

export const SERVICE_PROVIDERS_HUB_PATH = "/service-providers";
export const PROFILE_SERVICE_PATH = "/profile/service";
export const PROFILE_SERVICE_MANAGE_PATH = "/profile/service/manage";
export const SERVICE_PROVIDERS_APPLY_PATH = `${SERVICE_PROVIDERS_HUB_PATH}?apply=1`;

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

export const serviceApplyPath = (category: ServiceCategoryPhase0) =>
  SERVICE_CATEGORY_CONFIG[category].applyHref;

/** @deprecated Offering detail removed — redirects to category list */
export const serviceOfferingDetailPath = (
  category: ServiceCategoryPhase0,
  _offeringId?: number,
) => serviceListPath(category);

export type ServiceManageTab = "inquiries" | "requests" | "calendar" | "location";

export const serviceManagePath = (
  category: ServiceCategoryPhase0,
  tab?: ServiceManageTab,
) => {
  const params = new URLSearchParams();
  params.set("category", category);
  if (tab) params.set("tab", tab);
  return `${PROFILE_SERVICE_MANAGE_PATH}?${params.toString()}`;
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
    return category ? serviceManagePath(category, "inquiries") : PROFILE_SERVICE_PATH;
  }
  // Farmer mine list lives in the unified profile requests hub.
  const params = new URLSearchParams();
  params.set("domain", "service");
  if (category) params.set("category", category);
  const qs = params.toString();
  return `/profile/requests?${qs}`;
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
    kind?: ServiceRequestKind;
    /** @deprecated Prefer kind */
    visibility?: "OPEN" | "DIRECT";
    targetServiceProfileId?: number | null;
    /** @deprecated Prefer targetServiceProfileId */
    targetBusinessId?: number | null;
    targetOfferingId?: number | null;
    title?: string | null;
    windowFrom?: string | null;
    windowTo?: string | null;
  },
) => {
  const base = `/services/${SERVICE_CATEGORY_CONFIG[category].slug}/request`;
  const params = new URLSearchParams();

  const targetId = opts?.targetServiceProfileId ?? opts?.targetBusinessId ?? null;
  const kind: ServiceRequestKind =
    opts?.kind ??
    (opts?.visibility === "DIRECT" || (targetId != null && targetId > 0)
      ? "DIRECT_INQUIRY"
      : "OPEN_REQUEST");

  params.set("kind", kind);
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

  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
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
