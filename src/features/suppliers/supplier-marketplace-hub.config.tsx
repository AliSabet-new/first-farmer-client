import type { HubAction } from "@/components/mobile-tab-bar/types";

import type { BusinessKind } from "@/features/businesses/business-kind";
import {
  buildApplyKindHref,
  businessKindRequestPath,
  BUSINESS_KIND_SHORT_LABELS,
  BUSINESS_KIND_SUBTITLES,
} from "@/features/businesses/business-kind";
import {
  applySupplierKindIcon,
  supplierDirectoryIcon,
} from "@/features/suppliers/supplier-marketplace-icons";

export const getSupplierMarketplaceHubMeta = (kind: BusinessKind) => {
  const short = BUSINESS_KIND_SHORT_LABELS[kind];
  return {
    fabLabel: "ثبت",
    fabAriaLabel: `ثبت درخواست یا عضویت تأمین‌کننده ${short}`,
    hubTitle: kind === "PRODUCT" ? "بازار تأمین محصول" : `بازار ${short}`,
    hubDescription: `درخواست تأمین ${short} یا ثبت‌نام به‌عنوان تأمین‌کننده`,
  };
};

export const getSupplierMarketplaceHubActions = (
  kind: BusinessKind,
): HubAction[] => {
  const short = BUSINESS_KIND_SHORT_LABELS[kind];
  const subtitle = BUSINESS_KIND_SUBTITLES[kind];

  return [
    {
      id: "supply-request",
      title: `درخواست تأمین ${short}`,
      description: `${short} مورد نیازتان را ثبت کنید تا تأمین‌کنندگان پیشنهاد قیمت بدهند`,
      href: businessKindRequestPath(kind),
      requiresAuth: true,
      iconSrc: supplierDirectoryIcon(kind),
    },
    {
      id: "apply-supplier",
      title: `ثبت‌نام تأمین‌کننده ${short}`,
      description: subtitle,
      href: buildApplyKindHref(kind),
      requiresAuth: true,
      iconSrc: applySupplierKindIcon(kind),
    },
  ];
};
