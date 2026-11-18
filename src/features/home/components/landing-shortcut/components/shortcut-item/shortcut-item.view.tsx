"use client";

import { ShortcutDisabledLink } from "@/features/home/components/landing-shortcut/components/shortcut-disabled-link.view";
import { resolveBadgePaint } from "@/features/home/components/landing-shortcut/components/shortcut-tile-ring-badge.view";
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
    const isKnowledge = tone === "knowledge";
    const paint = resolveBadgePaint(item.badgeColor);
    const pillFallback = tileBadge === "به زودی" ? "#d97706" : "#ef4444";

    const card = isKnowledge ? (
      <>
        <span className="relative block size-9 shrink-0">
          <ShortcutIcon
            iconKey={item.iconKey}
            alt={item.title.replace(/\n/g, " ")}
            className="object-contain scale-100 group-hover:scale-100"
            priority={priority}
            unoptimized
          />
        </span>
        <span className="line-clamp-2 w-full whitespace-pre-line text-center text-[11px] font-extrabold leading-4 text-gray-800">
          {item.title}
        </span>
      </>
    ) : (
      <>
        {tileBadge ? (
          <span
            className={cn(
              "absolute top-1.5 left-1.5 z-10 max-w-[calc(100%-0.75rem)] truncate rounded px-1.5 py-px text-[7px] font-bold leading-none text-white shadow-xs",
              paint.className,
            )}
            style={!paint.className ? { backgroundColor: paint.css || pillFallback } : undefined}
          >
            {tileBadge}
          </span>
        ) : null}
        <span className="relative mt-0.5 flex size-11 items-center justify-center">
          <span className="relative block size-10">
            <ShortcutIcon
              iconKey={item.iconKey}
              alt={item.title.replace(/\n/g, " ")}
              className="object-contain scale-100 group-hover:scale-100"
              priority={priority}
              unoptimized
            />
          </span>
        </span>
        <span className="line-clamp-2 w-full whitespace-pre-line text-center text-[9.5px] font-extrabold leading-tight text-gray-800">
          {item.title}
        </span>
      </>
    );

    const cardClass = cn(
      "group flex h-full w-full flex-col items-center text-center transition duration-200",
      isKnowledge
        ? "gap-1.5 rounded-xl border border-gray-200/80 bg-white px-1 pt-1.5 pb-1.5 shadow-sm hover:border-emerald-300"
        : "relative aspect-[1/1.02] justify-between overflow-hidden rounded-xl border border-gray-200 bg-white px-2 pt-1.5 pb-1.5 shadow-xs hover:border-emerald-500",
      !isKnowledge && tileBadge === "به زودی" && "hover:border-orange-500",
      isDisabled && "cursor-not-allowed hover:border-gray-200",
    );

    return (
      <ShortcutDisabledLink
        href={item.href}
        isDisabled={isDisabled}
        onClick={onSelect}
        className={cn(cardClass, !isDisabled && "active:scale-95")}
      >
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
