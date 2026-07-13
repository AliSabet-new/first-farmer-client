"use client";

import { Link } from "@/components/link";
import { formatCountLabel } from "@/features/home/components/landing-shortcut/utils/format-count-label";
import { ShortcutIcon } from "@/features/home/components/landing-shortcut/utils/shortcut-icons";

import type { ShortcutItemProps } from "@/features/home/components/landing-shortcut/components/shortcut-item/types";

const formatCompactCount = (n: number) => {
  const full = formatCountLabel(n);
  return full.replace(/\s*مورد$/, "").trim();
};

export const ShortcutItem = ({
  item,
  showCount = false,
  isLoadingCount = false,
  variant = "default",
}: ShortcutItemProps) => {
  const badge = item.description?.trim();
  const shouldShowCount = showCount && item.count != null;
  const isMinimal = variant === "minimal";

  if (isMinimal) {
    return (
      <Link
        href={item.href}
        className="group mx-auto flex w-full max-w-16 flex-col items-center gap-1.5 transition-transform duration-200 active:scale-[0.97]"
      >
        <div className="relative aspect-square w-[3.35rem] overflow-hidden rounded-full bg-muted/40 ring-1 ring-border/50 transition duration-200 group-hover:ring-primary/25">
          <ShortcutIcon iconKey={item.iconKey} alt={item.title} />
        </div>
        <span className="line-clamp-2 w-full text-center text-[11px] font-medium leading-snug text-foreground/85 transition-colors group-hover:text-primary">
          {item.title}
        </span>
      </Link>
    );
  }

  return (
    <Link
      href={item.href}
      className="group mx-auto flex w-full max-w-17 flex-col items-center transition-transform duration-200 active:scale-[0.96]"
    >
      <div className="relative aspect-square w-full overflow-hidden rounded-full shadow-[0_8px_18px_-10px_rgba(15,23,42,0.55)] ring-2 ring-background transition duration-200 group-hover:ring-primary/30 group-hover:shadow-[0_10px_22px_-10px_rgba(0,140,69,0.45)]">
        <ShortcutIcon iconKey={item.iconKey} alt={item.title} />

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
    </Link>
  );
};
