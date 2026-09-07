import {
  SERVICE_CATEGORY_CONFIG,
  type ServiceCategoryPhase0,
  serviceCategoryFromSlug,
} from "@/features/service-providers/service-category.registry";

export const SERVICE_PROVIDERS_HUB_PATH = "/service-providers";
/** Opens service-provider apply category sheet on the hub (no intro page). */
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

export const serviceOfferingDetailPath = (
  category: ServiceCategoryPhase0,
  offeringId: number,
) => `/services/${SERVICE_CATEGORY_CONFIG[category].slug}/offerings/${offeringId}`;

export const serviceManageOfferingsPath = (_businessId?: number) =>
  `/me/business/service/offerings`;

export const serviceManagePresencePath = (_businessId?: number) =>
  `/me/business/service/presence`;

export const serviceJobsPath = (tab?: "mine" | "incoming") => {
  if (tab === "incoming") return "/services/jobs?tab=incoming";
  if (tab === "mine") return "/services/jobs?tab=mine";
  return "/services/jobs";
};

export const serviceJobDetailPath = (id: number) => `/services/jobs/${id}`;

export const serviceProviderPublicPath = (slug: string) =>
  `/service-providers/${encodeURIComponent(slug)}`;

export const serviceManageRequestsPath = () => `/me/business/service/requests`;

/** Full-page service job request (OPEN or DIRECT via query). */
export const serviceRequestPath = (
  category: ServiceCategoryPhase0,
  opts?: {
    visibility?: "OPEN" | "DIRECT";
    targetBusinessId?: number | null;
    targetOfferingId?: number | null;
    title?: string | null;
  },
) => {
  const base = `/services/${SERVICE_CATEGORY_CONFIG[category].slug}/request`;
  const params = new URLSearchParams();
  const hasTarget =
    (opts?.targetBusinessId != null && opts.targetBusinessId > 0) ||
    (opts?.targetOfferingId != null && opts.targetOfferingId > 0);
  const visibility =
    opts?.visibility === "DIRECT" || hasTarget ? "DIRECT" : opts?.visibility;
  if (visibility === "DIRECT") params.set("visibility", "DIRECT");
  if (opts?.targetBusinessId != null && opts.targetBusinessId > 0) {
    params.set("businessId", String(opts.targetBusinessId));
  }
  if (opts?.targetOfferingId != null && opts.targetOfferingId > 0) {
    params.set("offeringId", String(opts.targetOfferingId));
  }
  const title = opts?.title?.trim();
  if (title) params.set("title", title);
  const qs = params.toString();
  return qs ? `${base}?${qs}` : base;
};
/** Legacy equipment URLs → services Phase 0. */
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
