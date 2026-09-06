export { ServiceProvidersHubPageView } from "@/features/service-providers/hub/service-providers-hub-page.view";
export { ServiceOfferingsListPageView } from "@/features/service-providers/browse/service-offerings-list-page.view";
export { ServiceMapPageView } from "@/features/service-providers/browse/service-map-page.view";
export { ServiceOfferingDetailPageView } from "@/features/service-providers/browse/service-offering-detail-page.view";
export { ServiceProviderPublicPageView } from "@/features/service-providers/browse/service-provider-public-page.view";
export { ServiceOfferingsManagePageView } from "@/features/service-providers/manage/service-offerings-manage-page.view";
export { ServicePresenceManagePageView } from "@/features/service-providers/manage/service-presence-manage-page.view";
export { ServiceProviderApplyPageView } from "@/features/service-providers/apply/service-provider-apply-page.view";
export { ServiceProviderApplyIntroPageView } from "@/features/service-providers/apply/service-provider-apply-intro-page.view";
export { ServiceRequestPageView } from "@/features/service-providers/jobs/service-request-page.view";
export { ServiceJobsPageView } from "@/features/service-providers/jobs/service-jobs-page.view";
export { ServiceJobDetailPageView } from "@/features/service-providers/jobs/service-job-detail-page.view";

export {
  CLIENT_SERVICE_CATEGORIES_PHASE0,
  SERVICE_CATEGORY_CONFIG,
  SERVICE_CATEGORY_PHASE0_LIST,
  isServiceCategoryPhase0,
  isServiceCategorySlug,
  serviceCategoryById,
  serviceCategoryFromSlug,
  type ClientServiceCategoryConfig,
  type ServiceBrowseMode,
  type ServiceCategoryPhase0,
  type ServiceLocationPolicy,
} from "@/features/service-providers/service-category.registry";

export {
  SERVICE_PROVIDERS_HUB_PATH,
  SERVICE_PROVIDERS_APPLY_INTRO_PATH,
  serviceListPath,
  serviceMapPath,
  serviceApplyPath,
  serviceOfferingDetailPath,
  serviceManageOfferingsPath,
  serviceManagePresencePath,
  serviceManageRequestsPath,
  serviceJobsPath,
  serviceJobDetailPath,
  serviceRequestPath,
  serviceProviderPublicPath,
  resolveServiceDefaultBrowseHref,
  LEGACY_EQUIPMENT_SERVICE_REDIRECTS,
} from "@/features/service-providers/service-providers.routes";

export * from "@/features/service-providers/types";
export * from "@/features/service-providers/service-providers.icons";
