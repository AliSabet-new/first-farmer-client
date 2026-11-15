import {
  BUSINESS_KIND_SUBTITLES,
  buildApplyKindHref,
} from "@/features/businesses/business-kind";
import { SERVICE_CATEGORY_PHASE0_LIST } from "@/features/service-providers/service-category.registry";
import { resolveServiceDefaultBrowseHref } from "@/features/service-providers/service-providers.routes";
import {
  APPLY_COMBINE_ICON,
  APPLY_DRONE_ICON,
  APPLY_GREENHOUSE_ICON,
  APPLY_LAB_ICON,
  SERVICE_COMBINE_ICON,
  SERVICE_DRONE_ICON,
  SERVICE_GREENHOUSE_ICON,
  SERVICE_LAB_ICON,
} from "@/features/service-providers/service-providers.icons";

import {
  APPLY_EQUIPMENT_SUPPLIER_ICON,
  APPLY_INPUTS_SUPPLIER_ICON,
  APPLY_PRODUCT_SUPPLIER_ICON,
  EQUIPMENT_SUPPLIERS_ICON,
  INPUTS_SUPPLIERS_ICON,
  PRODUCT_SUPPLIERS_ICON,
} from "@/features/suppliers/supplier-marketplace-icons";

import type { HubActionStep } from "@/components/mobile-tab-bar/types";

export type HubKindOption = {
  id: string;
  title: string;
  description?: string;
  href: string;
  iconSrc: string;
  requiresAuth?: boolean;
};

const SERVICE_CATEGORY_BROWSE_ICON: Record<string, string> = {
  DRONE: SERVICE_DRONE_ICON,
  COMBINE: SERVICE_COMBINE_ICON,
  LAB: SERVICE_LAB_ICON,
  GREENHOUSE: SERVICE_GREENHOUSE_ICON,
};

const SERVICE_CATEGORY_APPLY_ICON: Record<string, string> = {
  DRONE: APPLY_DRONE_ICON,
  COMBINE: APPLY_COMBINE_ICON,
  LAB: APPLY_LAB_ICON,
  GREENHOUSE: APPLY_GREENHOUSE_ICON,
};

const serviceCategoryBrowseOptions = (): HubKindOption[] =>
  SERVICE_CATEGORY_PHASE0_LIST.map((item) => ({
    id: `browse-service-${item.slug}`,
    title: item.shortLabelFa,
    description: item.browseTaglineFa,
    href: resolveServiceDefaultBrowseHref(item.slug),
    iconSrc: SERVICE_CATEGORY_BROWSE_ICON[item.id] ?? SERVICE_DRONE_ICON,
    requiresAuth: false,
  }));

const serviceCategoryApplyOptions = (): HubKindOption[] =>
  SERVICE_CATEGORY_PHASE0_LIST.map((item) => ({
    id: `apply-service-${item.slug}`,
    title: item.shortLabelFa,
    description: item.applyTaglineFa,
    href: item.applyHref,
    iconSrc: SERVICE_CATEGORY_APPLY_ICON[item.id] ?? APPLY_DRONE_ICON,
    requiresAuth: true,
  }));

export const HUB_KIND_OPTIONS: Record<HubActionStep, HubKindOption[]> = {
  "request-kind": [
    {
      id: "request-product",
      title: "محصول",
      description: "محصول مورد نیازتان",
      href: "/product-suppliers/request",
      iconSrc: PRODUCT_SUPPLIERS_ICON,
      requiresAuth: true,
    },
    {
      id: "request-inputs",
      title: "نهاده",
      description: "نهاده مورد نیازتان",
      href: "/inputs-suppliers/request",
      iconSrc: INPUTS_SUPPLIERS_ICON,
      requiresAuth: true,
    },
    {
      id: "request-equipment",
      title: "تجهیزات",
      description: "تجهیزات مورد نیازتان",
      href: "/equipment-suppliers/request",
      iconSrc: EQUIPMENT_SUPPLIERS_ICON,
      requiresAuth: true,
    },
  ],
  "apply-kind": [
    {
      id: "apply-product",
      title: "محصول",
      description: BUSINESS_KIND_SUBTITLES.PRODUCT,
      href: buildApplyKindHref("PRODUCT"),
      iconSrc: APPLY_PRODUCT_SUPPLIER_ICON,
      requiresAuth: true,
    },
    {
      id: "apply-inputs",
      title: "نهاده",
      description: BUSINESS_KIND_SUBTITLES.INPUTS,
      href: buildApplyKindHref("INPUTS"),
      iconSrc: APPLY_INPUTS_SUPPLIER_ICON,
      requiresAuth: true,
    },
    {
      id: "apply-equipment",
      title: "تجهیزات",
      description: BUSINESS_KIND_SUBTITLES.EQUIPMENT,
      href: buildApplyKindHref("EQUIPMENT"),
      iconSrc: APPLY_EQUIPMENT_SUPPLIER_ICON,
      requiresAuth: true,
    },
  ],
  "apply-service-category": serviceCategoryApplyOptions(),
  "browse-service-category": serviceCategoryBrowseOptions(),
};

export const HUB_KIND_STEP_META: Record<
  HubActionStep,
  { title: string; description: string }
> = {
  "request-kind": {
    title: "درخواست تأمین",
    description: "یکی را انتخاب کنید",
  },
  "apply-kind": {
    title: "ثبت‌نام تأمین‌کننده",
    description: "یکی را انتخاب کنید",
  },
  "apply-service-category": {
    title: "ثبت‌نام خدمات‌دهنده",
    description: "نوع خدمتی که ارائه می‌دهید را انتخاب کنید",
  },
  "browse-service-category": {
    title: "خدمات‌دهندگان",
    description: "خدمت مورد نظر خود را انتخاب کنید",
  },
};
