"use client";

import type { ReactNode } from "react";
import { Link } from "@/components/link";
import { Building2, Sprout } from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  BUSINESS_KIND_SHORT_LABELS,
  BUSINESS_KIND_SUBTITLES,
  buildApplyKindHref,
  type BusinessKind,
} from "@/features/businesses/business-kind";
import { ShortcutIcon } from "@/features/home/components/landing-shortcut/utils/shortcut-icons";
import type { LandingShortcutIconKey } from "@/features/home/components/landing-shortcut/types";
import { cn } from "@/lib/utils";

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
  PRODUCT: <Building2 className="size-7" />,
  INPUTS: <Sprout className="size-7" />,
};

const KIND_TONE: Record<BusinessKind, string> = {
  PRODUCT: "bg-emerald-50 text-primary",
  INPUTS: "bg-amber-50 text-amber-800",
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
    subtitle: BUSINESS_KIND_SUBTITLES.PRODUCT,
    href: "/suppliers",
    iconKey: "productSuppliers",
  },
  {
    kind: "INPUTS",
    title: BUSINESS_KIND_SHORT_LABELS.INPUTS,
    subtitle: BUSINESS_KIND_SUBTITLES.INPUTS,
    href: "/inputs",
    iconKey: "inputsSuppliers",
  },
];

export const ApplyCategorySheet = ({
  open,
  onOpenChange,
  options = APPLY_KIND_OPTIONS,
  title = "انتخاب کنید",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  options?: ApplyKindOption[];
  title?: string;
}) => {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        hideCloseButton
        overlayClassName="z-[300]"
        className="z-[310] mx-auto w-full max-w-md gap-0 overflow-hidden rounded-t-[28px] border-0 px-0 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2"
      >
        <div className="mx-auto h-1.5 w-12 shrink-0 rounded-full bg-muted-foreground/30" />
        <SheetHeader className="px-5 pb-0 pt-3 text-right" dir="rtl">
          <SheetTitle className="text-[15px] font-bold">{title}</SheetTitle>
        </SheetHeader>

        {options.length === 0 ? (
          <p className="px-5 py-8 text-right text-[13px] text-muted-foreground" dir="rtl">
            درخواستی برای ثبت باقی نمانده است.
          </p>
        ) : (
          <div className="flex items-stretch justify-start gap-2.5 px-5 pb-5 pt-4" dir="rtl">
            {options.map((option) => {
              const label =
                option.title ??
                (option.kind ? BUSINESS_KIND_SHORT_LABELS[option.kind] : option.category);

              return (
                <Link
                  key={option.kind ?? option.href}
                  href={option.href}
                  onClick={() => onOpenChange(false)}
                  className="group flex min-w-0 items-center gap-2.5 rounded-2xl border border-border/70 bg-card px-3 py-2.5 shadow-[0_8px_20px_-14px_rgba(15,23,42,0.4)] ring-1 ring-border/40 transition hover:border-primary/30 hover:ring-primary/20 active:scale-[0.98]"
                >
                  <span
                    className={cn(
                      "relative flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl ring-1 ring-border/50",
                      option.iconKey
                        ? "bg-muted/35"
                        : option.kind
                          ? KIND_TONE[option.kind]
                          : "bg-primary/10 text-primary",
                    )}
                  >
                    {option.iconKey ? (
                      <ShortcutIcon
                        iconKey={option.iconKey}
                        alt={label ?? ""}
                        className="object-contain p-1.5"
                      />
                    ) : option.kind ? (
                      KIND_ICON[option.kind]
                    ) : (
                      <Building2 className="size-6" />
                    )}
                  </span>
                  <span className="min-w-0 text-right">
                    <span className="block text-[11px] font-bold leading-5 text-foreground group-hover:text-primary">
                      {label}
                    </span>
                    {option.subtitle ? (
                      <span className="mt-0.5 block max-w-[7.25rem] text-[10px] leading-4 text-muted-foreground line-clamp-2">
                        {option.subtitle}
                      </span>
                    ) : null}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};
