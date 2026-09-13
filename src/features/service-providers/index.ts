export { ServiceProvidersHubPageView } from "@/features/service-providers/hub/service-providers-hub-page.view";
export { ProfileServicePageView } from "@/features/service-providers/hub/profile-service-page.view";
export { ServiceProvidersListPageView } from "@/features/service-providers/browse/service-providers-list-page.view";
/** @deprecated Prefer ServiceProvidersListPageView */
export { ServiceProvidersListPageView as ServiceOfferingsListPageView } from "@/features/service-providers/browse/service-providers-list-page.view";
export { ServiceMapPageView } from "@/features/service-providers/browse/service-map-page.view";
export { ServiceProviderPublicPageView } from "@/features/service-providers/browse/service-provider-public-page.view";
export {
  ServiceRatesManagePageView,
  ServiceOfferingsManagePageView,
} from "@/features/service-providers/manage/service-rates-manage-page.view";
export { ServicePresenceManagePageView } from "@/features/service-providers/manage/service-presence-manage-page.view";
export { ServiceCalendarManagePageView } from "@/features/service-providers/manage/service-calendar-manage-page.view";
export { ServiceProviderApplyPageView } from "@/features/service-providers/apply/service-provider-apply-page.view";
export { ServiceRequestPageView } from "@/features/service-providers/jobs/service-request-page.view";
export { ServiceJobsPageView } from "@/features/service-providers/jobs/service-jobs-page.view";
export { ServiceMineRequestsPanel } from "@/features/service-providers/jobs/service-mine-requests-panel.view";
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
  SERVICE_PROVIDERS_APPLY_PATH,
  PROFILE_SERVICE_PATH,
  PROFILE_SERVICE_MANAGE_PATH,
  serviceListPath,
  serviceMapPath,
  serviceMapLockedRequestPath,
  serviceApplyPath,
  serviceOfferingDetailPath,
  serviceManagePath,
  serviceEditPath,
  serviceManageRatesPath,
  serviceManageOfferingsPath,
  serviceManagePresencePath,
  serviceManageCalendarPath,
  serviceManageRequestsPath,
  serviceJobsPath,
  serviceJobDetailPath,
  serviceRequestPath,
  serviceProviderPublicPath,
  resolveServiceDefaultBrowseHref,
  LEGACY_EQUIPMENT_SERVICE_REDIRECTS,
} from "@/features/service-providers/service-providers.routes";

export { ProfileServiceManagePageView } from "@/features/service-providers/hub/profile-service-manage-page.view";
export { ProfileServiceEditPageView } from "@/features/service-providers/hub/profile-service-edit-page.view";

export * from "@/features/service-providers/types";
export * from "@/features/service-providers/service-providers.icons";
