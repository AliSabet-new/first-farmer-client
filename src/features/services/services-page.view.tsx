"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { Link } from "@/components/link";
import { MobileTabBarWithSuspense } from "@/components/mobile-tab-bar";
import { ApplyCategorySheet } from "@/features/businesses/components/apply-category-sheet.view";
import { ShortcutDisabledLink } from "@/features/home/components/landing-shortcut/components/shortcut-disabled-link.view";
import { ShortcutIcon } from "@/features/home/components/landing-shortcut/utils/shortcut-icons";
import type { LandingShortcutItem } from "@/features/home/components/landing-shortcut/types";
import { useServicesPageData } from "@/features/services/api/use-services-page-data.api";
import { useComingSoonServiceDisabled } from "@/features/services/hooks/use-coming-soon-service-disabled";
import { SERVICES_SUPPORT_LINKS, type ServicesLinkItem } from "@/features/services/services.config";
import { cn } from "@/lib/utils";

type SheetKind = "apply" | "apply-service";

const BUY_HINT: Record<string, { hint: string; well: string }> = {
  "product-suppliers": { hint: "از باغ و مزرعه", well: "bg-amber-50" },
  "inputs-suppliers": { hint: "کود، سم و بذر", well: "bg-sky-50" },
  "equipment-suppliers": { hint: "ماشین و ابزار", well: "bg-violet-50" },
};

const JOIN_HINT: Record<string, string> = {
  "apply-supplier": "فروشگاه خود را بسازید",
  "apply-service-provider": "خدمات تخصصی ثبت کنید",
};

const FIELD_HINT: Record<string, string> = {
  "service-drone": "سم‌پاشی و تصویر",
  "service-combine": "برداشت مکانیزه",
  "service-lab": "آزمایش خاک",
};

export const ServicesPageView = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { buy, join, field } = useServicesPageData();
  const { resolveDisabled } = useComingSoonServiceDisabled();
  const [sheet, setSheet] = useState<SheetKind | null>(null);

  const applyQuery = searchParams.get("apply");
  const sheetFromQuery: SheetKind | null =
    applyQuery === "supplier"
      ? "apply"
      : applyQuery === "service" || applyQuery === "1"
        ? "apply-service"
        : null;
  const activeSheet = sheet ?? sheetFromQuery;

  const clearApplyQuery = () => {
    if (!applyQuery) return;
    router.replace("/services", { scroll: false });
  };

  const openSheetForAction = (action?: string) => {
    if (action === "apply-kind") setSheet("apply");
    else if (action === "apply-service-category") setSheet("apply-service");
  };

  const setSheetOpen = (kind: SheetKind, open: boolean) => {
    setSheet(open ? kind : null);
    if (!open) clearApplyQuery();
  };

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md bg-background pb-28" dir="rtl">
      <header className="border-b border-border px-4 py-3.5">
        <h1 className="text-[17px] font-bold text-foreground">خدمات</h1>
        <p className="mt-0.5 text-[12px] text-muted-foreground">چه کاری می‌خواهید انجام دهید؟</p>
      </header>

      <div className="space-y-6 px-4 py-4">
        <section>
          <SectionLabel title="خرید از تأمین‌کننده" />
          <div className="grid grid-cols-3 gap-2">
            {buy.map((item) => (
              <BuyTile
                key={item.id}
                item={item}
                hint={BUY_HINT[item.id]?.hint}
                wellClass={BUY_HINT[item.id]?.well}
              />
            ))}
          </div>
        </section>

        <section>
          <SectionLabel title="عضویت" />
          <div className="grid grid-cols-2 gap-2">
            {join.map((item) => (
              <JoinCard
                key={item.id}
                item={item}
                hint={JOIN_HINT[item.id]}
                onSelect={() => openSheetForAction(item.action)}
              />
            ))}
          </div>
        </section>

        <section>
          <SectionLabel title="خدمات میدانی" hint="به‌زودی" />
          <div className="grid grid-cols-3 gap-2">
            {field.map((item) => (
              <FieldTile
                key={item.id}
                item={item}
                hint={FIELD_HINT[item.id]}
                disabled={resolveDisabled(item.disable)}
              />
            ))}
          </div>
        </section>

        <section>
          <SectionLabel title="پشتیبانی" />
          <div className="overflow-hidden rounded-2xl border border-border">
            {SERVICES_SUPPORT_LINKS.map((link, index) => (
              <SupportRow
                key={link.id}
                item={link}
                isLast={index === SERVICES_SUPPORT_LINKS.length - 1}
              />
            ))}
          </div>
        </section>
      </div>

      <ApplyCategorySheet
        open={activeSheet === "apply"}
        onOpenChange={(open) => setSheetOpen("apply", open)}
        step="apply-kind"
      />
      <ApplyCategorySheet
        open={activeSheet === "apply-service"}
        onOpenChange={(open) => setSheetOpen("apply-service", open)}
        step="apply-service-category"
      />

      <MobileTabBarWithSuspense />
    </div>
  );
};

const SectionLabel = ({ title, hint }: { title: string; hint?: string }) => (
  <div className="mb-2 flex items-baseline justify-between">
    <h2 className="text-[13px] font-bold text-foreground">{title}</h2>
    {hint ? <span className="text-[11px] text-muted-foreground">{hint}</span> : null}
  </div>
);

const IconWell = ({
  item,
  className,
}: {
  item: Pick<LandingShortcutItem, "iconKey">;
  className?: string;
}) => (
  <span className={cn("relative block shrink-0 overflow-hidden rounded-xl", className)}>
    <ShortcutIcon iconKey={item.iconKey} alt="" className="object-contain p-1" />
  </span>
);

const BuyTile = ({
  item,
  hint,
  wellClass,
}: {
  item: LandingShortcutItem;
  hint?: string;
  wellClass?: string;
}) => (
  <ShortcutDisabledLink
    href={item.href}
    isDisabled={false}
    className="flex flex-col items-center rounded-2xl border border-border bg-card px-1.5 py-3 text-center"
  >
    <IconWell item={item} className={cn("size-12", wellClass ?? "bg-muted")} />
    <span className="mt-2 line-clamp-2 text-[11px] font-bold leading-4 text-foreground">
      {item.title.trim()}
    </span>
    {hint ? <span className="mt-1 text-[10px] leading-4 text-muted-foreground">{hint}</span> : null}
  </ShortcutDisabledLink>
);

const JoinCard = ({
  item,
  hint,
  onSelect,
}: {
  item: LandingShortcutItem;
  hint?: string;
  onSelect: () => void;
}) => {
  const primary = item.id === "apply-supplier";
  const badge = item.badgeLabel?.trim();

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "flex min-h-[132px] flex-col items-start justify-between rounded-2xl p-3 text-right",
        primary ? "bg-primary text-primary-foreground" : "border border-border bg-card text-foreground",
      )}
    >
      <span className="flex w-full items-start justify-between gap-2">
        <IconWell
          item={item}
          className={cn("size-11", primary ? "bg-white/20" : "bg-primary/10")}
        />
        {badge ? (
          <span className="rounded-md bg-orange-500 px-1.5 py-0.5 text-[9px] font-bold leading-none text-white">
            {badge}
          </span>
        ) : null}
      </span>
      <span className="mt-3 block">
        <span className="block text-[13px] font-bold leading-5">{item.title.trim()}</span>
        {hint ? (
          <span
            className={cn(
              "mt-0.5 block text-[11px] leading-4",
              primary ? "text-primary-foreground/80" : "text-muted-foreground",
            )}
          >
            {hint}
          </span>
        ) : null}
      </span>
    </button>
  );
};

const FieldTile = ({
  item,
  hint,
  disabled,
}: {
  item: LandingShortcutItem;
  hint?: string;
  disabled?: boolean;
}) => {
  const className =
    "flex flex-col items-center rounded-2xl border border-border bg-muted/40 px-1.5 py-3 text-center";
  const body = (
    <>
      <IconWell item={item} className="size-11 bg-background" />
      <span className="mt-2 line-clamp-2 text-[11px] font-bold leading-4 text-foreground">
        {item.title.trim()}
      </span>
      {hint ? <span className="mt-1 text-[10px] leading-4 text-muted-foreground">{hint}</span> : null}
    </>
  );

  if (disabled) {
    return (
      <div aria-disabled="true" className={className}>
        {body}
      </div>
    );
  }

  return (
    <ShortcutDisabledLink href={item.href} isDisabled={false} className={className}>
      {body}
    </ShortcutDisabledLink>
  );
};

const SupportRow = ({ item, isLast }: { item: ServicesLinkItem; isLast: boolean }) => {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      className={cn("flex items-center gap-3 px-3 py-3", !isLast && "border-b border-border")}
    >
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-muted text-foreground">
        {Icon ? <Icon className="size-4" /> : null}
      </span>
      <span className="min-w-0 flex-1 text-right">
        <span className="block truncate text-[13px] font-medium text-foreground">{item.title}</span>
        {item.subtitle ? (
          <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">{item.subtitle}</span>
        ) : null}
      </span>
    </Link>
  );
};
