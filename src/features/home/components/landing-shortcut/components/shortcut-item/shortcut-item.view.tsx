"use client";

import { ShortcutDisabledLink } from "@/features/home/components/landing-shortcut/components/shortcut-disabled-link.view";
import { resolveBadgePaint } from "@/features/home/components/landing-shortcut/components/shortcut-tile-ring-badge.view";
import { formatCountLabel } from "@/features/home/components/landing-shortcut/utils/format-count-label";
import { ShortcutIcon } from "@/features/home/components/landing-shortcut/utils/shortcut-icons";
import { useComingSoonServiceDisabled } from "@/features/services/hooks/use-coming-soon-service-disabled";
import { cn } from "@/lib/utils";

import type { ShortcutItemProps } from "@/features/home/components/landing-shortcut/components/shortcut-item/types";
import type { LandingShortcutIconKey } from "@/features/home/components/landing-shortcut/types";

const SERVICE_RING: Partial<Record<LandingShortcutIconKey, string>> = {
  applySupplier: "#f97316",
  productSuppliers: "#16a34a",
  inputsSuppliers: "#0f766e",
  equipmentSuppliers: "#2563eb",
  applyServiceProvider: "#059669",
  equipmentDrone: "#d97706",
  equipmentCombine: "#c2410c",
  equipmentLab: "#0284c7",
};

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
    const isKnowledge = tone === "knowledge";
    const showRing = !isKnowledge;
    const paint = resolveBadgePaint(item.badgeColor);
    const fallbackColor = !paint.className && !paint.css ? SERVICE_RING[item.iconKey] || "#16a34a" : paint.css;
    const pillFallback = tileBadge === "به زودی" ? "#d97706" : "#ef4444";

    const card = (
      <>
        <span className="relative flex shrink-0 flex-col items-center">
          <span className={cn("relative block", showRing ? "size-11" : "size-9")}>
            {showRing ? (
              <span
                aria-hidden
                className={cn("absolute inset-0 rounded-full", paint.className)}
                style={fallbackColor ? { backgroundColor: fallbackColor } : undefined}
              />
            ) : null}
            {showRing ? <span aria-hidden className="absolute inset-[2.5px] rounded-full bg-white" /> : null}
            <span className={cn("absolute overflow-hidden rounded-full", showRing ? "inset-[5px]" : "inset-0", isDisabled && "opacity-60")}>
              <span className="relative block size-full">
                <ShortcutIcon
                  iconKey={item.iconKey}
                  alt={item.title}
                  className="object-contain scale-100 mix-blend-multiply group-hover:scale-100"
                  priority={priority}
                  unoptimized
                />
              </span>
            </span>
          </span>
          {tileBadge ? (
            <span
              className={cn(
                "relative z-10 -mt-2 max-w-full truncate rounded-[5px] px-1 py-px text-[8px] font-bold leading-none text-white shadow-sm ring-2 ring-white",
                paint.className,
              )}
              style={!paint.className ? { backgroundColor: paint.css || pillFallback } : undefined}
            >
              {tileBadge}
            </span>
          ) : null}
        </span>
        <span
          className={cn(
            "line-clamp-2 w-full text-center text-[11px] font-extrabold leading-4",
            isDisabled ? "text-gray-500" : "text-gray-800",
          )}
        >
          {item.title}
        </span>
      </>
    );

    const cardClass = cn(
      "group flex h-full w-full flex-col items-center gap-1.5 text-center transition duration-200",
      isKnowledge
        ? "rounded-xl border border-gray-200/80 bg-white px-1 pt-1.5 pb-1.5 shadow-sm hover:border-emerald-300"
        : "rounded-xl border border-gray-200 bg-white px-1 pt-2 pb-1.5 shadow-sm hover:border-emerald-400",
      isDisabled && "cursor-not-allowed hover:border-gray-200",
    );

    if (isDisabled) {
      return (
        <div aria-disabled="true" className={cardClass}>
          {card}
        </div>
      );
    }

    return (
      <ShortcutDisabledLink href={item.href} isDisabled={false} onClick={onSelect} className={cn(cardClass, "active:scale-95")}>
        {card}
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
