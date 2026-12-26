/**
 * Client Phase 0 registry — subset of server SERVICE_CATEGORY_REGISTRY.
 * Adding a category later = append here + tile + routes (no new drawer architecture).
 */

import {
  SERVICE_COMBINE_ICON,
  SERVICE_COMBINE_MAP_ICON,
  SERVICE_DRONE_ICON,
  SERVICE_DRONE_MAP_ICON,
  SERVICE_LAB_ICON,
  SERVICE_LAB_MAP_ICON,
  SERVICE_GREENHOUSE_ICON,
  SERVICE_GREENHOUSE_MAP_ICON,
} from "@/features/service-providers/service-providers.icons";

export const CLIENT_SERVICE_CATEGORIES_PHASE0 = [
  "DRONE",
  "COMBINE",
  "LAB",
  "GREENHOUSE",
] as const;

export type ServiceCategoryPhase0 =
  (typeof CLIENT_SERVICE_CATEGORIES_PHASE0)[number];

export type ServiceLocationPolicy = "LIVE" | "STATIC" | "NONE";
export type ServiceBrowseMode = "map" | "list";

export type ClientServiceCategoryConfig = {
  id: ServiceCategoryPhase0;
  slug: "drone" | "combine" | "lab" | "greenhouse";
  labelFa: string;
  shortLabelFa: string;
  locationPolicy: ServiceLocationPolicy;
  defaultBrowse: ServiceBrowseMode;
  supportsLivePresence: boolean;
  /** DRONE/COMBINE need preferred time; LAB is find + price only. */
  needsScheduling: boolean;
  /** Short create-flow hint under the category label. */
  createHintFa: string;
  applyHref: string;
  listHref: string;
  mapHref: string;
  mapBadgeFa: string;
  /** Short line under the title in apply drawers. */
  applyTaglineFa: string;
  /** Short line under the title when browsing services. */
  browseTaglineFa: string;
  specialtySchemaId: string;
  iconSrc: string;
  /** Artwork for browse-map markers (map-drone / map-combine; lab TBD). */
  mapIconSrc: string;
  enabled: true;
  /** Farmer request CTAs stay on only while the category is on the home grid. */
  farmerRequestsEnabled: boolean;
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
    needsScheduling: true,
    createHintFa: "زمان، قیمت و پیدا کردن ارائه‌دهنده — زمان ترجیحی را از تقویم انتخاب کنید",
    applyHref: "/services/drone/apply",
    listHref: "/services/drone",
    mapHref: "/services/drone/map",
    mapBadgeFa: "نقشه زنده",
    applyTaglineFa: "سم‌پاشی و پایش هوایی مزارع",
    browseTaglineFa: "پهپادهای آماده نزدیک شما",
    specialtySchemaId: "drone_v1",
    iconSrc: SERVICE_DRONE_ICON,
    mapIconSrc: SERVICE_DRONE_MAP_ICON,
    enabled: true,
    farmerRequestsEnabled: true,
  },
  COMBINE: {
    id: "COMBINE",
    slug: "combine",
    labelFa: "کمباین",
    shortLabelFa: "کمباین",
    locationPolicy: "LIVE",
    defaultBrowse: "map",
    supportsLivePresence: true,
    needsScheduling: true,
    createHintFa: "زمان، قیمت و پیدا کردن ارائه‌دهنده — زمان ترجیحی را از تقویم انتخاب کنید",
    applyHref: "/services/combine/apply",
    listHref: "/services/combine",
    mapHref: "/services/combine/map",
    mapBadgeFa: "نقشه زنده",
    applyTaglineFa: "برداشت مکانیزه گندم و غلات",
    browseTaglineFa: "کمباین آماده خدمت در منطقه شما",
    specialtySchemaId: "combine_v1",
    iconSrc: SERVICE_COMBINE_ICON,
    mapIconSrc: SERVICE_COMBINE_MAP_ICON,
    enabled: true,
    farmerRequestsEnabled: false,
  },
  LAB: {
    id: "LAB",
    slug: "lab",
    labelFa: "آزمایشگاه",
    shortLabelFa: "آزمایشگاه",
    locationPolicy: "STATIC",
    defaultBrowse: "list",
    supportsLivePresence: false,
    needsScheduling: false,
    createHintFa: "زمان مهم نیست — شرح کار و قیمت کافی است",
    applyHref: "/services/lab/apply",
    listHref: "/services/lab",
    mapHref: "/services/lab/map",
    mapBadgeFa: "نقشه مراکز",
    applyTaglineFa: "آزمایش خاک، آب و گیاه",
    browseTaglineFa: "مراکز آزمایشگاهی کشاورزی",
    specialtySchemaId: "lab_v1",
    iconSrc: SERVICE_LAB_ICON,
    mapIconSrc: SERVICE_LAB_MAP_ICON,
    enabled: true,
    farmerRequestsEnabled: false,
  },
  GREENHOUSE: {
    id: "GREENHOUSE",
    slug: "greenhouse",
    labelFa: "خدمات گلخانه",
    shortLabelFa: "گلخانه",
    locationPolicy: "STATIC",
    defaultBrowse: "list",
    supportsLivePresence: false,
    needsScheduling: true,
    createHintFa: "نشا، ظرفیت تولید یا فضای گلخانه — زمان تحویل را مشخص کنید",
    applyHref: "/services/greenhouse/apply",
    listHref: "/services/greenhouse",
    mapHref: "/services/greenhouse/map",
    mapBadgeFa: "نقشه مراکز",
    applyTaglineFa: "نشا، ظرفیت تولید و فضای گلخانه",
    browseTaglineFa: "گلخانه‌های تولید نشا و فضا",
    specialtySchemaId: "greenhouse_v1",
    iconSrc: SERVICE_GREENHOUSE_ICON,
    mapIconSrc: SERVICE_GREENHOUSE_MAP_ICON,
    enabled: true,
    farmerRequestsEnabled: true,
  },
};

export const SERVICE_CATEGORY_PHASE0_LIST = CLIENT_SERVICE_CATEGORIES_PHASE0.map(
  (id) => SERVICE_CATEGORY_CONFIG[id],
);

export const SERVICE_REQUEST_CATEGORY_LIST = SERVICE_CATEGORY_PHASE0_LIST.filter(
  (item) => item.farmerRequestsEnabled,
);

export const isServiceCategoryPhase0 = (
  value: string | null | undefined,
): value is ServiceCategoryPhase0 =>
  value === "DRONE" || value === "COMBINE" || value === "LAB" || value === "GREENHOUSE";

export const serviceCategoryAllowsFarmerRequests = (
  category: string | null | undefined,
): boolean => {
  if (!isServiceCategoryPhase0(category)) return false;
  return SERVICE_CATEGORY_CONFIG[category].farmerRequestsEnabled;
};

export const isServiceCategorySlug = (
  value: string | null | undefined,
): value is ClientServiceCategoryConfig["slug"] =>
  value === "drone" || value === "combine" || value === "lab" || value === "greenhouse";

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

/** Every service category requires a home city + map pin on apply. */
export const serviceCategoriesRequireHomeCity = (
  categories: readonly string[] | null | undefined,
): boolean => {
  void categories;
  return true;
};
