"use client";

import { BottomActionSheet } from "@/components/bottom-action-sheet";
import { HubActionTile } from "@/components/bottom-action-sheet/hub-action-tile.view";
import {
  HUB_KIND_OPTIONS,
  HUB_KIND_STEP_META,
} from "@/components/mobile-tab-bar/hub-kind-options.config";
import {
  BUSINESS_KIND_SHORT_LABELS,
  BUSINESS_KIND_SUBTITLES,
  buildApplyKindHref,
  type BusinessKind,
} from "@/features/businesses/business-kind";
import {
  APPLY_EQUIPMENT_SUPPLIER_ICON,
  APPLY_INPUTS_SUPPLIER_ICON,
  APPLY_PRODUCT_SUPPLIER_ICON,
  APPLY_SUPPLIER_ICON,
  EQUIPMENT_SUPPLIERS_ICON,
  INPUTS_SUPPLIERS_ICON,
  PRODUCT_SUPPLIERS_ICON,
} from "@/features/suppliers/supplier-marketplace-icons";
import { isComingSoonService } from "@/features/services/services.config";
import { useComingSoonServiceDisabled } from "@/features/services/hooks/use-coming-soon-service-disabled";
import type { LandingShortcutIconKey } from "@/features/home/components/landing-shortcut/types";
import { useAuthStatus } from "@/hooks/use-auth-status";
import { navigateToProtectedRoute } from "@/lib/auth-navigation";
import { withReturnQuery } from "@/lib/auth-intent.utils";

import type { HubActionStep } from "@/components/mobile-tab-bar/types";

export type ApplyKindOption = {
  kind?: BusinessKind;
  category?: string;
  title?: string;
  subtitle: string;
  href: string;
  iconKey?: LandingShortcutIconKey;
  iconSrc?: string;
};

export const buildApplyHref = (category: "SUPPLIER" | "DRONE" | "COMBINE") => {
  if (category === "SUPPLIER") return buildApplyKindHref("PRODUCT");
  if (category === "DRONE") return "/services/drone/apply";
  return "/services/combine/apply";
};

/** @deprecated Use `step="apply-kind"` on ApplyCategorySheet for the hub-aligned drawer. */
export const APPLY_KIND_OPTIONS: ApplyKindOption[] = [
  {
    kind: "PRODUCT",
    title: "محصول",
    subtitle: BUSINESS_KIND_SUBTITLES.PRODUCT,
    href: buildApplyKindHref("PRODUCT"),
    iconKey: "applyProductSupplier",
    iconSrc: APPLY_PRODUCT_SUPPLIER_ICON,
  },
  {
    kind: "INPUTS",
    title: "نهاده",
    subtitle: BUSINESS_KIND_SUBTITLES.INPUTS,
    href: buildApplyKindHref("INPUTS"),
    iconKey: "applyInputsSupplier",
    iconSrc: APPLY_INPUTS_SUPPLIER_ICON,
  },
  {
    kind: "EQUIPMENT",
    title: "تجهیزات",
    subtitle: BUSINESS_KIND_SUBTITLES.EQUIPMENT,
    href: buildApplyKindHref("EQUIPMENT"),
    iconKey: "applyEquipmentSupplier",
    iconSrc: APPLY_EQUIPMENT_SUPPLIER_ICON,
  },
];

export const REQUEST_KIND_OPTIONS: ApplyKindOption[] = [
  {
    kind: "PRODUCT",
    title: "محصول",
    subtitle: "محصول مورد نیازتان",
    href: "/product-suppliers/request",
    iconKey: "productSuppliers",
    iconSrc: PRODUCT_SUPPLIERS_ICON,
  },
  {
    kind: "INPUTS",
    title: "نهاده",
    subtitle: "نهاده مورد نیازتان",
    href: "/inputs-suppliers/request",
    iconKey: "inputsSuppliers",
    iconSrc: INPUTS_SUPPLIERS_ICON,
  },
  {
    kind: "EQUIPMENT",
    title: "تجهیزات",
    subtitle: "تجهیزات مورد نیازتان",
    href: "/equipment-suppliers/request",
    iconKey: "equipmentSuppliers",
    iconSrc: EQUIPMENT_SUPPLIERS_ICON,
  },
];

export const BROWSE_KIND_OPTIONS: ApplyKindOption[] = [
  {
    kind: "PRODUCT",
    title: "محصول",
    subtitle: "تأمین‌کنندگان محصولات",
    href: "/product-suppliers",
    iconKey: "productSuppliers",
    iconSrc: PRODUCT_SUPPLIERS_ICON,
  },
  {
    kind: "INPUTS",
    title: "نهاده",
    subtitle: "تأمین‌کنندگان نهاده",
    href: "/inputs-suppliers",
    iconKey: "inputsSuppliers",
    iconSrc: INPUTS_SUPPLIERS_ICON,
  },
  {
    kind: "EQUIPMENT",
    title: "تجهیزات",
    subtitle: "تأمین‌کنندگان تجهیزات",
    href: "/equipment-suppliers",
    iconKey: "equipmentSuppliers",
    iconSrc: EQUIPMENT_SUPPLIERS_ICON,
  },
];

type ApplyCategorySheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Matches the plus-drawer sub-step (apply / request kind picker). */
  step?: HubActionStep;
  options?: ApplyKindOption[];
  title?: string;
  description?: string;
};

export const ApplyCategorySheet = ({
  open,
  onOpenChange,
  step,
  options = APPLY_KIND_OPTIONS,
  title,
  description,
}: ApplyCategorySheetProps) => {
  const { resolveDisabled } = useComingSoonServiceDisabled();
  const authStatus = useAuthStatus();

  const hubMeta = step ? HUB_KIND_STEP_META[step] : null;
  const hubOptions = step ? HUB_KIND_OPTIONS[step] : null;
  const sheetTitle = hubMeta?.title ?? title ?? "تأمین";
  const sheetDescription = hubMeta?.description ?? description;
  const horizontalCompact =
    step === "apply-service-category" || step === "apply-kind";

  const closeAndGo = (href: string, requiresAuth = true) => {
    onOpenChange(false);
    if (requiresAuth && authStatus === "unauthenticated") {
      window.location.assign(withReturnQuery("/auth/signin", href));
      return;
    }
    navigateToProtectedRoute(href);
  };

  const optionsGridClass = horizontalCompact
    ? "flex flex-row gap-2"
    : "grid grid-cols-2 gap-3";

  return (
    <BottomActionSheet
      open={open}
      onOpenChange={onOpenChange}
      title={sheetTitle}
      description={sheetDescription}
    >
      {hubOptions ? (
        <div className={optionsGridClass}>
          {hubOptions.map((option) => (
            <HubActionTile
              key={option.id}
              title={option.title}
              description={option.description}
              iconSrc={option.iconSrc}
              variant={horizontalCompact ? "compact" : "default"}
              disabled={resolveDisabled(isComingSoonService(option.href))}
              onClick={() => {
                if (resolveDisabled(isComingSoonService(option.href))) return;
                closeAndGo(option.href, option.requiresAuth);
              }}
            />
          ))}
        </div>
      ) : options.length === 0 ? (
        <p className="py-6 text-center text-[13px] text-muted-foreground">
          درخواستی برای ثبت باقی نمانده است.
        </p>
      ) : (
        <div className={optionsGridClass}>
          {options.map((option) => {
            const label =
              option.title ??
              (option.kind
                ? BUSINESS_KIND_SHORT_LABELS[option.kind]
                : option.category);

            return (
              <HubActionTile
                key={option.kind ?? option.href}
                title={label ?? ""}
                description={option.subtitle}
                iconSrc={option.iconSrc ?? APPLY_SUPPLIER_ICON}
                variant={horizontalCompact ? "compact" : "default"}
                href={option.href}
                onNavigate={() => onOpenChange(false)}
              />
            );
          })}
        </div>
      )}
    </BottomActionSheet>
  );
};
