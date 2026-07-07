"use client";

import { Link } from "@/components/link";
import { ShortcutIcon } from "@/features/home/components/landing-shortcut/utils/shortcut-icons";
import { formatCountLabel } from "@/features/home/components/landing-shortcut/utils/format-count-label";
import type { LandingShortcutItem } from "@/features/home/components/landing-shortcut/types";
import { cn } from "@/lib/utils";

type ServicesGridCardProps = {
  item: LandingShortcutItem;
  showCount?: boolean;
};

export const ServicesGridCard = ({ item, showCount = false }: ServicesGridCardProps) => {
  const badge = item.description?.trim();
  const hasCount = showCount && item.count != null;

  return (
    <Link
      href={item.href}
      className="group flex flex-col items-center text-center active:scale-95"
    >
      <div className="relative mb-2">
        {badge ? (
          <span
            className={cn(
              "absolute -top-1 right-0 z-10 rounded-full px-1.5 py-0.5 text-[8px] font-bold text-white shadow-sm",
              item.iconKey === "videos" ? "bg-newreezGreen" : "bg-red-500",
            )}
          >
            {badge}
          </span>
        ) : null}

        <div className="relative size-[72px]">
          <div className="absolute inset-2 rounded-full bg-newreezGreen/10 blur-md transition group-hover:bg-newreezGreen/20" />
          <div className="relative flex size-full items-center justify-center overflow-hidden rounded-full border border-border/60 bg-card shadow-sm transition group-hover:border-primary/25 group-hover:shadow-md">
            <div className="relative size-[58px]">
              <ShortcutIcon iconKey={item.iconKey} alt={item.title} />
            </div>
          </div>
        </div>
      </div>

      <span className="line-clamp-2 text-[11px] font-semibold leading-tight text-foreground transition group-hover:text-primary">
        {item.title}
      </span>

      {hasCount ? (
        <span className="mt-1 text-[10px] font-medium text-muted-foreground">
          {formatCountLabel(item.count ?? 0)}
        </span>
      ) : null}
    </Link>
  );
};
