import type { HubAction } from "@/components/mobile-tab-bar/types";
import { Building2, ClipboardList, Sprout } from "lucide-react";

import type { BusinessKind } from "@/features/businesses/business-kind";

export const getSupplierMarketplaceHubMeta = (kind: BusinessKind) => {
  const isInputs = kind === "INPUTS";
  return {
    fabLabel: "ثبت",
    fabAriaLabel: isInputs
      ? "ثبت درخواست یا عضویت تأمین‌کننده نهاده"
      : "ثبت درخواست یا عضویت تأمین‌کننده محصول",
    hubTitle: isInputs ? "بازار نهاده" : "بازار تأمین محصول",
    hubDescription: isInputs
      ? "درخواست تأمین نهاده یا ثبت‌نام به‌عنوان تأمین‌کننده"
      : "درخواست تأمین محصول یا ثبت‌نام به‌عنوان تأمین‌کننده",
  };
};

export const getSupplierMarketplaceHubActions = (
  kind: BusinessKind,
): HubAction[] => {
  const isInputs = kind === "INPUTS";

  return [
    {
      id: "supply-request",
      title: isInputs ? "درخواست تأمین نهاده" : "درخواست تأمین محصول",
      description: isInputs
        ? "نهاده مورد نیازتان را ثبت کنید تا تأمین‌کنندگان پیشنهاد قیمت بدهند"
        : "محصول مورد نیازتان را ثبت کنید تا تأمین‌کنندگان پیشنهاد بدهند",
      href: isInputs ? "/inputs/request" : "/suppliers/request",
      requiresAuth: true,
      icon: <ClipboardList className="size-5" />,
    },
    {
      id: "apply-supplier",
      title: isInputs
        ? "ثبت‌نام تأمین‌کننده نهاده"
        : "ثبت‌نام تأمین‌کننده محصول",
      description: isInputs
        ? "کود، بذر، سم و سایر نهاده‌ها را در پلتفرم عرضه کنید"
        : "محصولات کشاورزی خود را در پلتفرم عرضه کنید",
      href: `/suppliers/apply?kind=${kind}`,
      requiresAuth: true,
      icon: isInputs ? (
        <Sprout className="size-5" />
      ) : (
        <Building2 className="size-5" />
      ),
    },
  ];
};
