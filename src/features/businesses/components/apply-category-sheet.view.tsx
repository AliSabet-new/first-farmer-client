"use client";

import type { ReactNode } from "react";
import { Building2, Sprout } from "lucide-react";

import {
  BottomActionSheet,
  BottomActionSheetRow,
} from "@/components/bottom-action-sheet";
import {
  BUSINESS_KIND_SHORT_LABELS,
  BUSINESS_KIND_SUBTITLES,
  buildApplyKindHref,
  type BusinessKind,
} from "@/features/businesses/business-kind";
import { ShortcutIcon } from "@/features/home/components/landing-shortcut/utils/shortcut-icons";
import type { LandingShortcutIconKey } from "@/features/home/components/landing-shortcut/types";

export type ApplyKindOption = {
  kind?: BusinessKind;
  category?: string;
  title?: string;
  subtitle: string;
  href: string;
  iconKey?: LandingShortcutIconKey;
};

export const buildApplyHref = (category: "SUPPLIER" | "DRONE" | "COMBINE") => {
  if (category === "SUPPLIER") return buildApplyKindHref("PRODUCT");
  return `/suppliers/apply?category=${category}&equipment=${category}`;
};

const KIND_ICON: Record<BusinessKind, ReactNode> = {
  PRODUCT: <Building2 className="size-5" />,
  INPUTS: <Sprout className="size-5" />,
};

export const APPLY_KIND_OPTIONS: ApplyKindOption[] = [
  {
    kind: "PRODUCT",
    title: BUSINESS_KIND_SHORT_LABELS.PRODUCT,
    subtitle: BUSINESS_KIND_SUBTITLES.PRODUCT,
    href: buildApplyKindHref("PRODUCT"),
    iconKey: "applyProductSupplier",
  },
  {
    kind: "INPUTS",
    title: BUSINESS_KIND_SHORT_LABELS.INPUTS,
    subtitle: BUSINESS_KIND_SUBTITLES.INPUTS,
    href: buildApplyKindHref("INPUTS"),
    iconKey: "applyInputsSupplier",
  },
];

export const BROWSE_KIND_OPTIONS: ApplyKindOption[] = [
  {
    kind: "PRODUCT",
    title: BUSINESS_KIND_SHORT_LABELS.PRODUCT,
    subtitle: "مشاهده و جستجوی تأمین‌کنندگان محصولات کشاورزی",
    href: "/suppliers",
    iconKey: "productSuppliers",
  },
  {
    kind: "INPUTS",
    title: BUSINESS_KIND_SHORT_LABELS.INPUTS,
    subtitle: "مشاهده و جستجوی تأمین‌کنندگان نهاده",
    href: "/inputs",
    iconKey: "inputsSuppliers",
  },
];

type ApplyCategorySheetProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  options?: ApplyKindOption[];
  title?: string;
  description?: string;
};

export const ApplyCategorySheet = ({
  open,
  onOpenChange,
  options = APPLY_KIND_OPTIONS,
  title = "ثبت‌نام تأمین‌کننده",
  description = "نوع فعالیت خود را انتخاب کنید",
}: ApplyCategorySheetProps) => (
  <BottomActionSheet
    open={open}
    onOpenChange={onOpenChange}
    title={title}
    description={description}
  >
    {options.length === 0 ? (
      <p className="py-6 text-center text-[13px] leading-6 text-muted-foreground">
        درخواستی برای ثبت باقی نمانده است.
      </p>
    ) : (
      options.map((option) => {
        const label =
          option.title ??
          (option.kind ? BUSINESS_KIND_SHORT_LABELS[option.kind] : option.category);

        const icon = option.iconKey ? (
          <ShortcutIcon
            iconKey={option.iconKey}
            alt={label ?? ""}
            className="size-7 object-contain"
          />
        ) : option.kind ? (
          KIND_ICON[option.kind]
        ) : (
          <Building2 className="size-5" />
        );

        return (
          <BottomActionSheetRow
            key={option.kind ?? option.href}
            title={label ?? ""}
            description={option.subtitle}
            icon={icon}
            href={option.href}
            onNavigate={() => onOpenChange(false)}
          />
        );
      })
    )}
  </BottomActionSheet>
);
