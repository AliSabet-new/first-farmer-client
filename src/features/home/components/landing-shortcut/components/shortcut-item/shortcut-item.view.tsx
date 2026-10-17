"use client";

import { ShortcutDisabledLink } from "@/features/home/components/landing-shortcut/components/shortcut-disabled-link.view";
import { ShortcutTileRingBadge } from "@/features/home/components/landing-shortcut/components/shortcut-tile-ring-badge.view";
import { formatCountLabel } from "@/features/home/components/landing-shortcut/utils/format-count-label";
import { ShortcutIcon } from "@/features/home/components/landing-shortcut/utils/shortcut-icons";
import { useComingSoonServiceDisabled } from "@/features/services/hooks/use-coming-soon-service-disabled";
import { cn } from "@/lib/utils";

import type { ShortcutItemProps } from "@/features/home/components/landing-shortcut/components/shortcut-item/types";

const formatCompactCount = (n: number) => {
  const full = formatCountLabel(n);
  return full.replace(/\s*مورد$/, "").trim();
};

export const ShortcutItem = ({
  item,
  showCount = false,
  isLoadingCount = false,
  priority = false,
  variant = "default",
  disable = false,
  onSelect,
  tone = "plain",
}: ShortcutItemProps) => {
  const { resolveDisabled } = useComingSoonServiceDisabled();
  const isDisabled = resolveDisabled(disable || item.disable);
  const badge = item.description?.trim();
  const shouldShowCount = showCount && item.count != null;
  const isMinimal = variant === "minimal";
  const isTile = variant === "tile";

  if (isTile) {
    const tileBadge = item.badgeLabel?.trim();
    const showBadgeRing = Boolean(item.badgeRing || tileBadge);

    const icon = (
      <span className="relative block size-9 overflow-hidden rounded-full bg-muted/25">
        <ShortcutIcon iconKey={item.iconKey} alt={item.title} className="object-contain" priority={priority} />
      </span>
    );

    return (
      <ShortcutDisabledLink
        href={item.href}
        isDisabled={isDisabled}
        onClick={onSelect}
        className={cn(
          "group mx-auto flex aspect-square w-[88%] flex-col items-center justify-center gap-2 rounded-xl px-1 py-2 transition duration-200 active:scale-[0.97]",
          tone === "knowledge"
            ? "border-0 bg-emerald-50/50 shadow-none ring-0"
            : "bg-card shadow-[0_3px_10px_-6px_rgba(15,23,42,0.18)] ring-1 ring-border/60 hover:ring-primary/25",
        )}
      >
        {showBadgeRing ? (
          <ShortcutTileRingBadge label={tileBadge} color={item.badgeColor}>
            {icon}
          </ShortcutTileRingBadge>
        ) : (
          <div
            className={cn(
              "relative size-10 shrink-0 overflow-hidden rounded-lg",
              tone === "knowledge" && item.iconKey !== "videos"
                ? item.iconKey === "productsMap"
                  ? "bg-teal-50"
                  : "bg-emerald-50"
                : undefined,
            )}
          >
            <ShortcutIcon
              iconKey={item.iconKey}
              alt={item.title}
              className={tone === "knowledge" ? "object-contain p-1" : "object-contain"}
              priority={priority}
              unoptimized={item.iconKey === "videos"}
            />
          </div>
        )}

        <span
          className={cn(
            "line-clamp-2 w-full text-center text-[10px] font-semibold leading-snug transition-colors",
            isDisabled ? "text-muted-foreground" : "text-foreground group-hover:text-primary",
          )}
        >
          {item.title}
        </span>
      </ShortcutDisabledLink>
    );
  }

  if (isMinimal) {
    return (
      <ShortcutDisabledLink
        href={item.href}
        isDisabled={isDisabled}
        onClick={onSelect}
        className="group mx-auto flex w-full max-w-16 flex-col items-center gap-1.5 transition-transform duration-200 active:scale-[0.97]"
      >
        <div
          className={cn(
            "relative aspect-square w-[3.35rem] overflow-hidden rounded-full bg-muted/40 ring-1 ring-border/50 transition duration-200",
            !isDisabled && "group-hover:ring-primary/25",
          )}
        >
          <ShortcutIcon iconKey={item.iconKey} alt={item.title} priority={priority} />
        </div>
        <span
          className={cn(
            "line-clamp-2 w-full text-center text-[11px] font-medium leading-snug transition-colors",
            isDisabled ? "text-muted-foreground" : "text-foreground/85 group-hover:text-primary",
          )}
        >
          {item.title}
        </span>
      </ShortcutDisabledLink>
    );
  }

  return (
    <ShortcutDisabledLink
      href={item.href}
      isDisabled={isDisabled}
      onClick={onSelect}
      className="group mx-auto flex w-full max-w-17 flex-col items-center transition-transform duration-200 active:scale-[0.96]"
    >
      <div
        className={cn(
          "relative aspect-square w-full overflow-hidden rounded-full shadow-[0_8px_18px_-10px_rgba(15,23,42,0.55)] ring-2 ring-background transition duration-200",
          !isDisabled &&
            "group-hover:ring-primary/30 group-hover:shadow-[0_10px_22px_-10px_rgba(0,140,69,0.45)]",
        )}
      >
        <ShortcutIcon iconKey={item.iconKey} alt={item.title} priority={priority} />

        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 via-black/55 to-transparent px-1 pb-1.5 pt-6">
          <span className="line-clamp-2 text-center text-[9px] font-bold leading-3 text-white">
            {item.title}
          </span>

          {shouldShowCount ? (
            isLoadingCount ? (
              <span className="mx-auto mt-0.5 block h-2 w-8 animate-pulse rounded-full bg-white/30" aria-hidden />
            ) : (
              <span className="mt-0.5 block text-center text-[8px] font-semibold text-white/85 tabular-nums" dir="rtl">
                {formatCompactCount(item.count ?? 0)}
              </span>
            )
          ) : null}
        </div>

        {badge ? (
          <span className="absolute inset-s-1 top-1 z-10 max-w-13 truncate rounded-full bg-primary px-1.5 py-0.5 text-[7px] font-bold leading-none text-primary-foreground shadow-sm">
            {badge}
          </span>
        ) : null}
      </div>
    </ShortcutDisabledLink>
  );
};
