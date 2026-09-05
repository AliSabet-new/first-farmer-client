import {
  BUSINESS_KIND_SUBTITLES,
  buildApplyKindHref,
} from "@/features/businesses/business-kind";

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
};
