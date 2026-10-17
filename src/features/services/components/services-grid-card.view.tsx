"use client";

import { ShortcutDisabledLink } from "@/features/home/components/landing-shortcut/components/shortcut-disabled-link.view";
import { ShortcutTileRingBadge } from "@/features/home/components/landing-shortcut/components/shortcut-tile-ring-badge.view";
import { ShortcutIcon } from "@/features/home/components/landing-shortcut/utils/shortcut-icons";
import { formatCountLabel } from "@/features/home/components/landing-shortcut/utils/format-count-label";
import type { LandingShortcutItem } from "@/features/home/components/landing-shortcut/types";
import { useComingSoonServiceDisabled } from "@/features/services/hooks/use-coming-soon-service-disabled";
import { cn } from "@/lib/utils";

type ServicesGridCardProps = {
  item: LandingShortcutItem;
  featured?: boolean;
  showCount?: boolean;
  disable?: boolean;
  onSelect?: () => void;
};

export const ServicesGridCard = ({
  item,
  featured = false,
  showCount = false,
  disable = false,
  onSelect,
}: ServicesGridCardProps) => {
  const { resolveDisabled } = useComingSoonServiceDisabled();
  const isDisabled = resolveDisabled(disable || item.disable);
  const hasCount = showCount && item.count != null;
  const badge = item.badgeLabel?.trim();
  const showBadgeRing = Boolean(item.badgeRing || badge);

  const icon = featured ? (
    <span className="rounded-full bg-linear-to-tr from-primary via-emerald-400 to-lime-300 p-[2px] shadow-[0_6px_16px_-12px_rgba(0,140,69,0.7)] transition duration-200 group-hover:scale-[1.03]">
      <span className="block rounded-full bg-background p-[2px]">
        <span className="relative block size-[3.85rem] overflow-hidden rounded-full bg-muted">
          <ShortcutIcon iconKey={item.iconKey} alt={item.title} />
        </span>
      </span>
    </span>
  ) : (
    <span
      className={cn(
        "relative block size-[3.6rem] overflow-hidden rounded-full bg-muted/45 ring-1 ring-border/50 transition duration-200",
        !isDisabled && "group-hover:ring-primary/30",
      )}
    >
      <ShortcutIcon iconKey={item.iconKey} alt={item.title} />
    </span>
  );

  return (
    <ShortcutDisabledLink
      href={item.href}
      isDisabled={isDisabled}
      onClick={onSelect}
      className="group mx-auto flex w-full max-w-[5.25rem] flex-col items-center gap-1.5 text-center transition-transform active:scale-[0.97]"
    >
      {showBadgeRing ? (
        <ShortcutTileRingBadge label={badge} color={item.badgeColor}>
          {icon}
        </ShortcutTileRingBadge>
      ) : (
        icon
      )}

      <span
        className={cn(
          "line-clamp-2 w-full leading-snug transition-colors",
          isDisabled
            ? "text-muted-foreground"
            : "text-foreground group-hover:text-primary",
          featured ? "text-[12px] font-semibold" : "text-[11px] font-medium",
        )}
      >
        {item.title}
      </span>

      {hasCount ? (
        <span className="-mt-0.5 text-[10px] font-medium text-muted-foreground tabular-nums">
          {formatCountLabel(item.count ?? 0)}
        </span>
      ) : null}
    </ShortcutDisabledLink>
  );
};
