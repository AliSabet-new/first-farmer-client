/**
 * Client Phase 0 registry — subset of server SERVICE_CATEGORY_REGISTRY.
 * Adding a category later = append here + tile + routes (no new drawer architecture).
 */

export const CLIENT_SERVICE_CATEGORIES_PHASE0 = [
  "DRONE",
  "COMBINE",
  "LAB",
] as const;

export type ServiceCategoryPhase0 =
  (typeof CLIENT_SERVICE_CATEGORIES_PHASE0)[number];

export type ServiceLocationPolicy = "LIVE" | "STATIC" | "NONE";
export type ServiceBrowseMode = "map" | "list";

export type ClientServiceCategoryConfig = {
  id: ServiceCategoryPhase0;
  slug: "drone" | "combine" | "lab";
  labelFa: string;
  shortLabelFa: string;
  locationPolicy: ServiceLocationPolicy;
  defaultBrowse: ServiceBrowseMode;
  supportsLivePresence: boolean;
  applyHref: string;
  listHref: string;
  mapHref: string;
  mapBadgeFa: string;
  specialtySchemaId: string;
  iconSrc: string;
  enabled: true;
};

export const SERVICE_CATEGORY_CONFIG: Record<
  ServiceCategoryPhase0,
  ClientServiceCategoryConfig
> = {
  DRONE: {
    id: "DRONE",
    slug: "drone",
    labelFa: "پهپاد / سم‌پاشی",
    shortLabelFa: "پهپاد",
    locationPolicy: "LIVE",
    defaultBrowse: "map",
    supportsLivePresence: true,
    applyHref: "/services/drone/apply",
    listHref: "/services/drone",
    mapHref: "/services/drone/map",
    mapBadgeFa: "نقشه زنده",
    specialtySchemaId: "drone_v1",
    iconSrc: "/icons/drone.webp",
    enabled: true,
  },
  COMBINE: {
    id: "COMBINE",
    slug: "combine",
    labelFa: "کمباین",
    shortLabelFa: "کمباین",
    locationPolicy: "LIVE",
    defaultBrowse: "map",
    supportsLivePresence: true,
    applyHref: "/services/combine/apply",
    listHref: "/services/combine",
    mapHref: "/services/combine/map",
    mapBadgeFa: "نقشه زنده",
    specialtySchemaId: "combine_v1",
    iconSrc: "/icons/combine.webp",
    enabled: true,
  },
  LAB: {
    id: "LAB",
    slug: "lab",
    labelFa: "آزمایشگاه",
    shortLabelFa: "آزمایشگاه",
    locationPolicy: "STATIC",
    defaultBrowse: "list",
    supportsLivePresence: false,
    applyHref: "/services/lab/apply",
    listHref: "/services/lab",
    mapHref: "/services/lab/map",
    mapBadgeFa: "نقشه مراکز",
    specialtySchemaId: "lab_v1",
    iconSrc: "/icons/analytics.png",
    enabled: true,
  },
};

export const SERVICE_CATEGORY_PHASE0_LIST = CLIENT_SERVICE_CATEGORIES_PHASE0.map(
  (id) => SERVICE_CATEGORY_CONFIG[id],
);

export const isServiceCategoryPhase0 = (
  value: string | null | undefined,
): value is ServiceCategoryPhase0 =>
  value === "DRONE" || value === "COMBINE" || value === "LAB";

export const isServiceCategorySlug = (
  value: string | null | undefined,
): value is ClientServiceCategoryConfig["slug"] =>
  value === "drone" || value === "combine" || value === "lab";

export const serviceCategoryFromSlug = (
  slug: string | null | undefined,
): ClientServiceCategoryConfig | null => {
  if (!isServiceCategorySlug(slug)) return null;
  return SERVICE_CATEGORY_PHASE0_LIST.find((item) => item.slug === slug) ?? null;
};

export const serviceCategoryById = (
  id: string | null | undefined,
): ClientServiceCategoryConfig | null => {
  if (!isServiceCategoryPhase0(id)) return null;
  return SERVICE_CATEGORY_CONFIG[id];
};

/** STATIC categories need a home city; LIVE can skip and use presence later. */
export const serviceCategoriesRequireHomeCity = (
  categories: readonly string[] | null | undefined,
): boolean => {
  const list = categories ?? [];
  if (list.length === 0) return true;
  return list.some((id) => {
    const config = serviceCategoryById(id);
    if (!config) return true;
    return config.locationPolicy === "STATIC";
  });
};
